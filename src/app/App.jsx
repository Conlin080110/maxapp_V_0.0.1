import { Routes, Route, Navigate } from "react-router-dom";
import Home from "../pages/Home.jsx";
import Splash from "../pages/Splash.jsx";
import DeliverySplit from "../pages/DeliverySplit.jsx";
import SettleUp from "../pages/SettleUp.jsx";
import PickFood from "../pages/PickFood.jsx";
import SpendCheck from "../pages/SpendCheck.jsx";
import MedReminder from "../pages/MedReminder.jsx";
import Calendar from "../pages/Calendar.jsx";
import Focus from "../pages/Focus.jsx";
import QuickSplit from "../pages/QuickSplit.jsx";
import DateCalc from "../pages/DateCalc.jsx";
import Checklist from "../pages/Checklist.jsx";
import Timer from "../pages/Timer.jsx";

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Splash />} />
      <Route path="/home" element={<Home />} />
      <Route path="/delivery" element={<DeliverySplit />} />
      <Route path="/settle" element={<SettleUp />} />
      <Route path="/pick" element={<PickFood />} />
      <Route path="/spend" element={<SpendCheck />} />
      <Route path="/med" element={<MedReminder />} />
      <Route path="/calendar" element={<Calendar />} />

      <Route path="/timer" element={<Timer />} />
      <Route path="/check" element={<Checklist />} />
      <Route path="/date" element={<DateCalc />} />
      <Route path="/quick" element={<QuickSplit />} />
      <Route path="/focus" element={<Focus />} />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
