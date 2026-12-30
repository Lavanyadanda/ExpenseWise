// import { StrictMode } from 'react'
// import { createRoot } from 'react-dom/client'
// import './index.css'
// import ReactDOM from "react-dom/client";
// import React from "react";
// import App from './App.jsx'
// import { NotificationProvider } from "./context/NotificationContext.jsx";
// import { PreferencesProvider } from "./context/PreferencesContext";
// // createRoot(document.getElementById('root')).render(
// //   <StrictMode>
// //     <App />
// //   </StrictMode>,
// // )

// ReactDOM.createRoot(document.getElementById("root")).render(
//   <React.StrictMode>
//     <PreferencesProvider>
//       <NotificationProvider>
//       <App />
//       </NotificationProvider>
//     </PreferencesProvider>
//   </React.StrictMode>
// );




import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";

import "./index.css";
import App from "./App.jsx";

import { NotificationProvider } from "./context/NotificationContext.jsx";
import { PreferencesProvider } from "./context/PreferencesContext";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <PreferencesProvider>
        <NotificationProvider>
          <App />
        </NotificationProvider>
      </PreferencesProvider>
    </BrowserRouter>
  </React.StrictMode>
);
