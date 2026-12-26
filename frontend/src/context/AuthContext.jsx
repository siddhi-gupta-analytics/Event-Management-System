import { createContext, useContext, useEffect, useState } from "react";
import axios from "axios";


const AuthContext = createContext();


const API_URL = "http://localhost:5000/api";


export const useAuth = () => {
  const context = useContext(AuthContext);


  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }


  return context;
};


export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);


  useEffect(() => {
    const savedToken = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");


    try {
      if (savedToken && savedUser) {
        const parsedUser = JSON.parse(savedUser);


        setToken(savedToken);
        setUser(parsedUser);


        axios.defaults.headers.common.Authorization = `Bearer ${savedToken}`;
      }
    } catch (error) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      delete axios.defaults.headers.common.Authorization;
    } finally {
      setLoading(false);
    }
  }, []);


  const login = async (email, password, role) => {
    try {
      const response = await axios.post(`${API_URL}/auth/login/${role}`, {
        email: email.trim(),
        password
      });


      const responseData = response.data;


      const receivedToken = responseData.token;
      const receivedUser =
        responseData.user || responseData.organizer || responseData.admin;


      if (!receivedToken || !receivedUser) {
        return {
          success: false,
          message: "Invalid login response from server"
        };
      }


      const userWithRole = {
        ...receivedUser,
        role: receivedUser.role || role
      };


      localStorage.setItem("token", receivedToken);
      localStorage.setItem("user", JSON.stringify(userWithRole));


      axios.defaults.headers.common.Authorization = `Bearer ${receivedToken}`;


      setToken(receivedToken);
      setUser(userWithRole);


      return {
        success: true,
        user: userWithRole
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Login failed"
      };
    }
  };


  const register = async (formData, role) => {
    try {
      let endpoint = "";
      let payload = {};

      if (role === "organizer") {
        endpoint = `${API_URL}/auth/register/organizer`;
        payload = {
          companyName: formData.fullName,
          ownerName: formData.fullName,
          email: formData.email,
          password: formData.password,
          confirmPassword: formData.confirmPassword,
          phone: formData.phone,
          city: formData.city,
          state: formData.state
        };
      } else {
        endpoint = `${API_URL}/auth/register/user`;
        payload = {
          name: formData.fullName,
          email: formData.email,
          password: formData.password,
          confirmPassword: formData.confirmPassword,
          phone: formData.phone,
          city: formData.city,
          state: formData.state
        };
      }

      const response = await axios.post(endpoint, payload);

      return {
        success: true,
        message: response.data.message || "Registration successful"
      };
    } catch (error) {
      return {
        success: false,
        message: error.response?.data?.message || "Registration failed"
      };
    }
  };


  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");


    delete axios.defaults.headers.common.Authorization;


    setToken(null);
    setUser(null);
  };


  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(token),
    login,
    register,
    logout
  };


  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};