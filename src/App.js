import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import Header from './components/Header';
import SemesterSelector from './components/SemesterSelector';
import Results from './components/Results';
import { calculateGPA, calculateCGPA } from './utils/gradeCalculator';

const getGradePoint = (grade) => {
  const gradeMap = {
    'O': 10, 'A+': 9, 'A': 8, 'B+': 7, 'B': 6,
    'C': 5, 'P': 4, 'F': 0, 'Absent': 0
  };
  return gradeMap[grade] || 0;
};

function App() {
  const [currentSemesterData, setCurrentSemesterData] = useState({});
  const [gpaResults, setGpaResults] = useState({});
  const [cgpaResult, setCgpaResult] = useState(0);
  const [selectedSemesters, setSelectedSemesters] = useState({});
  const [isDarkMode, setIsDarkMode] = useState(false);

  // Calculate GPAs whenever semester data changes
  useEffect(() => {
    const newGpaResults = {};
    Object.keys(currentSemesterData).forEach(semester => {
      if (currentSemesterData[semester] && Object.keys(currentSemesterData[semester]).length > 0) {
        const result = calculateGPA(currentSemesterData[semester], parseInt(semester));
        newGpaResults[semester] = result.gpa;
      }
    });
    setGpaResults(newGpaResults);

    // Calculate CGPA when we have GPA results
    if (Object.keys(newGpaResults).length > 0) {
      setCgpaResult(calculateCGPA(newGpaResults, currentSemesterData));
    } else {
      setCgpaResult(0);
    }
  }, [currentSemesterData]);

  const handleSemesterToggle = (semester) => {
    setSelectedSemesters(prev => ({
      ...prev,
      [semester]: !prev[semester]
    }));
  };

  const handleSubjectGradeChange = (semester, subjectCode, grade) => {
    setCurrentSemesterData(prev => ({
      ...prev,
      [semester]: {
        ...prev[semester],
        [subjectCode]: grade
      }
    }));
  };

  const toggleDarkMode = () => {
    setIsDarkMode(prev => !prev);
  };

  return (
    <div className={`min-h-screen transition-all duration-500 ${
      isDarkMode 
        ? 'bg-gradient-to-br from-gray-900 via-purple-900 to-violet-900 text-white' 
        : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 text-gray-900'
    }`}>
      <Header isDarkMode={isDarkMode} onToggleDarkMode={toggleDarkMode} />
      
      <main className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <SemesterSelector
                selectedSemesters={selectedSemesters}
                onSemesterToggle={handleSemesterToggle}
                currentSemesterData={currentSemesterData}
                onSubjectGradeChange={handleSubjectGradeChange}
                isDarkMode={isDarkMode}
              />
            </div>
            <div className="lg:col-span-1">
              <Results
                gpaResults={gpaResults}
                cgpaResult={cgpaResult}
                isDarkMode={isDarkMode}
              />
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
