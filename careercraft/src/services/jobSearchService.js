
import authAPI from "./authService";

const JOBS_ENDPOINT = "/jobs";

export async function getJobs({
  page = 1,
  source = "all",
  search = "",
  remoteCursor = "",
} = {}) {
  const response = await authAPI.get(JOBS_ENDPOINT, {
    params: {
      page,
      source,
      search,
      remoteCursor: remoteCursor || undefined,
    },
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem("careerCraftToken")}`,
    },
  });

  return response.data;
}
