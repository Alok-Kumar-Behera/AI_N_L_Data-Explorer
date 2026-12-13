import {createContext,useContext,useState} from "react";
import api from "../services/api";
const Ctx=createContext(null);
export function AuthProvider({children}) {
 const [user,setUser]=useState(()=>{try{return JSON.parse(localStorage.getItem("user"));}catch{return null;}});
 const login=async (path,body)=>{const {data}=await api.post(`/auth/${path}`,body);localStorage.setItem("token",data.token);localStorage.setItem("user",JSON.stringify(data.user));setUser(data.user);};
 const logout=()=>{localStorage.removeItem("token");localStorage.removeItem("user");setUser(null);};
 return <Ctx.Provider value={{user,login,logout}}>{children}</Ctx.Provider>;
}
export const useAuth=()=>useContext(Ctx);
