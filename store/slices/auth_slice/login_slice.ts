import getAccessTokenApi from '@/services/api/auth_api/login_api';
import useAccessTokenMutation from '@/services/api/auth_api/login_api';
import { RootState } from '@/store/root-reducer';
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';


// Create an async thunk for fetching access token
export const fetchAccessToken = createAsyncThunk(
  'accessToken/fetchAccessToken',
  async ({ usr, pwd }:any) => {
    const response = await getAccessTokenApi(usr , pwd);
    return response;
  }
);
interface AuthState {
    token: any;
    user:any
    isLoading: boolean;
    error: string;
}

const initialState: AuthState = {
    token: '',
    user:'',
    isLoading: false,
    error: '',
};

const accessTokenSlice = createSlice({
  name: 'accessToken',
  initialState,
  reducers: {
    ClearToken(state?: any) {
      state.token = "";
      state.error = "";
      state.isLoading = true;
      state.user = "";
  },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAccessToken.pending, (state:any) => {
        state.isLoading = true;
        state.error =  "";
        state.token =  "";
        state.user = "";
      })
      .addCase(fetchAccessToken.fulfilled, (state?:any, action?:any) => {
        const token = action?.payload?.data?.access_token;
        state.isLoading = false;
        // Without a token the visitor is not signed in.
        if (!token) return;
        state.token = token;
        localStorage.setItem("LoggedIn", "true");
        state.user = "LoggedIn";
      })
      .addCase(fetchAccessToken.rejected, (state:any , action?:any) => {
        state.isLoading = true;
        state.error =  action?.payload;
      });
  },
});

//add data to store
export const get_access_token = (state: RootState) =>
  state.accessTokenSlice;

// Export the actions and reducer
export const {ClearToken } = accessTokenSlice.actions; // Add any actions you want to export
export default accessTokenSlice.reducer;
