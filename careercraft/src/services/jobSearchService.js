
import authAPI from "./authService";

const JOBS_ENDPOINT = "/jobs";

export async function getJobs({ page = 1, source = "all", search = "" } = {}) {
  const response = await authAPI.get(JOBS_ENDPOINT, {
    params: {
      page,
      source,
      search,
    },
    headers: {
      Authorization: `Bearer ${sessionStorage.getItem("careerCraftToken")}`,
    },
  });

  return response.data;
}
