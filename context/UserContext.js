// contexts/UserContext.js
import { baseUrlUser } from "@/components/lib/api";
import axios from "axios";
import { createContext, useContext, useEffect, useState } from "react";
import useSWR from "swr";

const UserContext = createContext(null);

const fetchUser= (url )=>{
  return axios.get(baseUrlUser + url)
}

export const UserProvider = ({ children }) => {
  const [isUserLogin, setIsUserLogin] = useState(false);

  useEffect(() => {
    setIsUserLogin(!!localStorage.getItem("token"));
  }, []);

  const { data: dataMe, isLoading: isLoadingMe, error } = useSWR(
    isUserLogin ? "user/client/my-profile" : null , fetchUser
  );

  return (
    <UserContext.Provider value={{ dataMe, isLoadingMe, error }}>
      {children}
    </UserContext.Provider>
  );
};

// Custom hook for easy access
export const useUser = () => useContext(UserContext);
