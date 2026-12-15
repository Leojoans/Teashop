// D:\tea\frontend\src\utils\image.js
import { FILE_URL } from "../services/api";

export const imgUrl = (path) =>
  path ? (path.startsWith("http") ? path : `${FILE_URL}${path}`) : "";