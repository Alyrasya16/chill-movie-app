import { useEffect } from "react";
import useUserStore from "../store/useUserStore";

const AppInitializer = ({ children }) => {
  const fetchUser = useUserStore((state) => state.fetchUser);

  useEffect(() => {
    fetchUser();
  }, [fetchUser]);

  return <>{children}</>;
};

export default AppInitializer;