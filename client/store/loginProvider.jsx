import loginContext from "./loginContext";
import { useState } from "react";
const LoginProvider = ({ children }) => {
  const [isLoading, setIsLoading] = useState(false);
  const contextValue = {
    isLoading,
    setIsLoading,
    
  };
  return (
    <loginContext.Provider value={contextValue}>
      {children}
    </loginContext.Provider>
  );
};
export default LoginProvider;
