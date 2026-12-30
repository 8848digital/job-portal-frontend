import ErrorNotice from "@/components/ErrorNotice";
import { filtersData } from "../../datasets/filter-data";
import { useId } from "react";

const FilterSection = ({
  isLoading,
  data,
  error,
  onRetry,
  selectedFilters,
  handleApplyFilters,
}: any) => {
  const id = useId();
  return (
    <div>
      {error && !data && <ErrorNotice message="The filters could not be loaded." onRetry={onRetry} />}
      {data?.message?.data?.map((filter: any) => {
        if (!filter?.values?.length) return null;
        return (
          <div className="widgets mb-11" key={filter?.name}>
            <h4 className="font-size-6 font-weight-semibold mb-6">
              {filter?.name}
            </h4>

            <ul className="list-unstyled filter-check-list">
              {filter?.values?.map((filterValue: string, index: number) => {
                const inputId = `${id}-${filter?.name}-${index}`.replace(/\s/g, "-");
                return (
                  <div className="d-flex" key={filterValue}>
                    <input
                      id={inputId}
                      type="checkbox"
                      name={filter?.name}
                      onChange={handleApplyFilters}
                      value={filterValue}
                      checked={selectedFilters.some(
                        (selectedFilter: any) =>
                          selectedFilter.name === filter?.name &&
                          selectedFilter?.value?.includes(filterValue)
                      )}
                    />
                    <label
                      className="form-check-label pl-2"
                      htmlFor={inputId}
                    >
                      {filterValue}
                    </label>
                  </div>
                );
              })}
            </ul>
          </div>
        );
      })}
    </div>
  );
};

export default FilterSection;
