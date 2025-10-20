import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { OnchainProviders } from "./providers/OnchainProviders";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import MizanPay from "./pages/MizanPay";
import Protocol from "./pages/Protocol";
import Dashboard from "./pages/Dashboard";
import Pay from "./pages/Pay";
import Docs from "./pages/Docs";
import SDKDemo from "./pages/SDKDemo";

function App() {
  return (
    <OnchainProviders>
      <Router>
        <Routes>
          <Route path="/pay/:linkId" element={<Pay />} />
          <Route path="/docs" element={<Docs />} />
          <Route path="/sdk-demo" element={<SDKDemo />} />
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/mizanpay" element={<MizanPay />} />
            <Route path="/protocol" element={<Protocol />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Route>
        </Routes>
      </Router>
    </OnchainProviders>
  );
}

export default App;
