
import api from "./api";

export const loginUser = async (credentials) => {
  try {
    const response = await api.post(
      "accounts/login/",
      credentials
    );

    return response.data;
  } catch (error) {
    throw error;
  }
};
