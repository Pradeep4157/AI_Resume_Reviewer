import { createContext } from "react";
const loginContext = createContext({
  isLoading: false,
  setIsLoading: () => {},
  handleData: () => {},

});
export default loginContext;
