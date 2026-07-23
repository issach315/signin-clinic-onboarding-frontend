import { baseApi } from "../baseApi";

export const locationsApi = baseApi.injectEndpoints({
  endpoints: (build) => ({
    searchLocations: build.query({
      query: (q) => ({ url: "/locations/search", params: { q } }),
    }),
  }),
});

export const { useSearchLocationsQuery } = locationsApi;
