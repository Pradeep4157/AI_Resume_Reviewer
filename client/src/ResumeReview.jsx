import './ResumeReview.css'; // Import the new stylesheet

function ResumeReview({ resumeData }) {
  if (!resumeData) return null;

  // Determine dynamic color based on score thresholds
  const isHighScore = resumeData.score > 80;

  return (
    <div className="resume-reviewer-container">
      
      {/* Score Card Section */}
      <div className="score-card">
        <h2>ATS Score</h2>
        <div 
          className={`score-display ${isHighScore ? 'high-score' : 'low-score'}`}
        >
          {resumeData.score} <span className="score-max">/ 100</span>
        </div>
        
        {/* Progress Bar Container */}
        <div className="progress-bar-bg">
          <div 
            className="progress-bar-fill" 
            style={{ width: `${resumeData.score}%` }}
          ></div>
        </div>
      </div>

      {/* Summary */}
      <p className="resume-summary">
        {resumeData.summary}
      </p>

      {/* Grid Layout for Split Metric Blocks */}
      <div className="metrics-grid">
        <div className="metric-card strength">
          <h3>💪 Strengths</h3>
          <ul>
            {resumeData.strengths.map((strength, index) => (
              <li key={index}>{strength}</li>
            ))}
          </ul>
        </div>

        <div className="metric-card weakness">
          <h3>⚠️ Weaknesses</h3>
          <ul>
            {resumeData.weaknesses.map((weakness, index) => (
              <li key={index}>{weakness}</li>
            ))}
          </ul>
        </div>
      </div>

      {/* Recommendations */}
      <div className="metric-card recommendation">
        <h3>🚀 Recommendations</h3>
        <ul>
          {resumeData.recommendations.map((rec, index) => (
            <li key={index}>{rec}</li>
          ))}
        </ul>
      </div>

      {/* Skills Analysis Grid */}
      <div className="metrics-grid">
        <div className="metric-card matched-skills">
          <h3>✅ Matched Skills</h3>
          <ul>
            {resumeData.matchedSkills && resumeData.matchedSkills.length > 0 ? (
              resumeData.matchedSkills.map((skill, index) => (
                <li key={index}>{skill}</li>
              ))
            ) : (
              <li>No explicitly matched skills found.</li>
            )}
          </ul>
        </div>

        <div className="metric-card missing-skills">
          <h3>🔍 Missing Skills</h3>
          <ul>
            {resumeData.missingSkills && resumeData.missingSkills.length > 0 ? (
              resumeData.missingSkills.map((skill, index) => (
                <li key={index}>{skill}</li>
              ))
            ) : (
              <li>No major missing skills identified.</li>
            )}
          </ul>
        </div>
      </div>

    </div>
  );
}

export default ResumeReview;