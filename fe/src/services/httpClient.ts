import axios from "axios";

export const httpClient = axios.create({
  baseURL: 'https://jnldqkqdbl.execute-api.sa-east-1.amazonaws.com'
})