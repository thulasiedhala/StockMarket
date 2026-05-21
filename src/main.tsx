
  import { createRoot } from "react-dom/client";
<BrowserRouter basename="/StockMarket">
  <App />
</BrowserRouter>
  import App from "./app/App.tsx";
  import "./styles/index.css";

  createRoot(document.getElementById("root")!).render(<App />);
  
