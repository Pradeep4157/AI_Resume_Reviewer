
import './App.css'
import { useState, useContext } from "react";
import ResumeReview from "./ResumeReview.jsx";
import FileUpload from "./FileUpload.jsx";
import loginContext from "../store/loginContext.jsx";

function App() {
  const [resumeData, setResumeData] = useState(null);
  const {isLoading} = useContext(loginContext);
  return (
    <div>
      
      <div><FileUpload setResumeData = {setResumeData} /></div>

      <div>{(isLoading === true) ? "Loading..." : (resumeData && <ResumeReview resumeData = {resumeData}/>)}</div>
    </div>
  )
}

export default App
