import { useState } from "react";
import LocationScreen     from "./components/Locationscreen";
import Header             from "./components/Header";
import Dashboard          from "./components/Dashboard";
import TransportAnalysis  from "./modules/TransportAnalysis";
import LivingAnalysis     from "./modules/LivingAnalysis";
import InvestmentAnalysis from "./modules/InvestmentAnalysis";
import TravelBudget       from "./modules/Travelbudget";
import DailyCommuter      from "./modules/DailyCommuter";
import HistoryPanel       from "./modules/HistoryPanel";

export default function App() {
  const [location,  setLocation]  = useState("");
  const [activeTab, setActiveTab] = useState(null);
  const [scores,    setScores]    = useState({});
  const [aqiData,   setAqiData]   = useState(null);
  const [history,   setHistory]   = useState([]);

  // called after OpenWeather validates + NVIDIA generates scores
  const handleLocation = (city, aiScores, aqi) => {
    if (!city || !aiScores) return;
    setLocation(city);
    setScores(aiScores);
    setAqiData(aqi || null);
    setActiveTab(null);
    setHistory(prev => [{
      location: city,
      scores:   aiScores,
      type:     "Initial Analysis",
      time:     new Date().toLocaleTimeString(),
    }, ...prev]);
  };

  const handleReset = () => {
    setLocation("");
    setActiveTab(null);
    setScores({});
    setAqiData(null);
  };

  if (!location) return <LocationScreen onSubmit={handleLocation} />;

  const moduleProps = { location, scores, aqiData };

  return (
    <div style={{ maxWidth: 820, margin: "0 auto", paddingBottom: 60 }}>
      <Header
        location={location}
        scores={scores}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onReset={handleReset}
      />
      <div style={{ padding: "24px 24px 0" }}>
        {!activeTab                 && <Dashboard          {...moduleProps} setActiveTab={setActiveTab} />}
        {activeTab === "transport"  && <TransportAnalysis  {...moduleProps} />}
        {activeTab === "living"     && <LivingAnalysis     {...moduleProps} />}
        {activeTab === "investment" && <InvestmentAnalysis {...moduleProps} />}
        {activeTab === "budget"     && <TravelBudget       {...moduleProps} />}
        {activeTab === "commuter"   && <DailyCommuter      {...moduleProps} />}
        {activeTab === "history"    && <HistoryPanel history={history} />}
      </div>
    </div>
  );
}