import './App.css';
import Sidebar from "./Sidebar.jsx";
import ChatWindow from "./ChatWindow.jsx";
import {MyContext} from "./MyContext.jsx";
import { useEffect, useState } from 'react';
import {v1 as uuidv1} from "uuid";
import Login from "./Login.jsx";

function App() {
  const [accessToken, setAccessToken] = useState(() => localStorage.getItem("sigmaGPTToken"));
  const [prompt, setPrompt] = useState("");
  const [reply, setReply] = useState(null);
  const [currThreadId, setCurrThreadId] = useState(uuidv1());
  const [prevChats, setPrevChats] = useState([]); //stores all chats of curr threads
  const [newChat, setNewChat] = useState(true);
  const [allThreads, setAllThreads] = useState([]);
  const logout = () => {
    localStorage.removeItem("sigmaGPTToken");
    setAccessToken(null);
  };

  useEffect(() => {
    const handleAuthExpired = () => setAccessToken(null);
    window.addEventListener("sigma-auth-expired", handleAuthExpired);
    return () => window.removeEventListener("sigma-auth-expired", handleAuthExpired);
  }, []);

  if (!accessToken) {
    return <Login onLogin={(token) => {
      localStorage.setItem("sigmaGPTToken", token);
      setAccessToken(token);
    }} />;
  }

  const providerValues = {
    prompt, setPrompt,
    reply, setReply,
    currThreadId, setCurrThreadId,
    newChat, setNewChat,
    prevChats, setPrevChats,
    allThreads, setAllThreads,
    logout
  }; 

  return (
    <div className='app'>
      <MyContext.Provider value={providerValues}>
          <Sidebar></Sidebar>
          <ChatWindow></ChatWindow>
        </MyContext.Provider>
    </div>
  )
}

export default App
