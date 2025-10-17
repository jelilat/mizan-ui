import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { OnchainProviders } from "./providers/OnchainProviders";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import MizanPay from "./pages/MizanPay";
import Protocol from "./pages/Protocol";
import Dashboard from "./pages/Dashboard";

function App() {
  return (
    <OnchainProviders>
      <Router>
        <Layout>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/mizanpay" element={<MizanPay />} />
            <Route path="/protocol" element={<Protocol />} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </Layout>
      </Router>
    </OnchainProviders>
  );
}

export default App;
