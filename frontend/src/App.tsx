import { Route, Routes } from "react-router-dom";
import HomePage from "./features/public/pages/HomePage";

function App() {
  return (
    <Routes>
     {/* public pages   */}
     <Route path="/"  element={<HomePage/>}/>
    </Routes>
  )
}

export default App
