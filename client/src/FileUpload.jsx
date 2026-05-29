import { useState, useContext } from "react";
import loginContext from "../store/loginContext";
import "./FileUpload.css"; // Make sure to import the CSS file!

function FileUpload({ setResumeData }) {
  const { setIsLoading } = useContext(loginContext);
  const [file, setFile] = useState(null);
  const [jobDescription, setJobDescription] = useState(""); // Track the textarea text

  const handleFileChange = (e) => {
    setFile(e.target.files[0]);
  };

  // Modified to take both the resume text and the job description
  async function handleReview(resumeText, jdText) {
    try {
      const res = await fetch("http://localhost:5000/review", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          text: resumeText, 
          jobDescription: jdText // Sending JD text to the backend
        }),
      });
      const data = await res.json();
      console.log("THIS IS THE RESPONSE OF AI : ", data);
      setResumeData(data);
      setIsLoading(false);
    } catch (error) {
      setIsLoading(false);
      console.log("Failed to get AI Suggestions", error);
    }
  }

  const handleUpload = async () => {
    if (!file) {
      alert("Please choose a file first!");
      return;
    }

    setIsLoading(true);
    setResumeData(null);
    
    const formData = new FormData();
    formData.append("myFile", file);
    
    try {
      const res = await fetch("http://localhost:5000/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      console.log("SERVER'S RESPONSE : ", data);
      
      // Pass both the parsed resume text and the job description text
      handleReview(data.text, jobDescription);
    } catch (err) {
      setIsLoading(false);
      console.log("File did not Upload", err);
    }
  };

  return (
    <div className="upload-card">
      <h1 className="main-title">AI Resume Reviewer</h1>
      
      <div className="file-row">
        <label className="custom-file-upload">
          <input type="file" onChange={handleFileChange} />
          {file ? file.name : "Choose File"}
        </label>
        <button className="upload-btn" onClick={handleUpload}>Upload & Analyze</button>
      </div>

      <div className="input-group">
        <label htmlFor="job-desc" className="field-label">Job Description (Optional)</label>
        <textarea
          id="job-desc"
          placeholder="Paste the job description details here to tailor your score..."
          rows="6"
          value={jobDescription}
          onChange={(e) => setJobDescription(e.target.value)}
        />
      </div>
    </div>
  );
}

export default FileUpload;