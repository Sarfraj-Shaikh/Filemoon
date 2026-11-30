import { Suspense, lazy } from "react"
import { Route, Routes } from "react-router-dom"
import Navbar from "../../components/Navbar/inde"

// ALL COMPONENTS
const Dashboard = lazy(() => import("./Dashboard"));
const Files = lazy(() => import("./Files"));
const SharedFiles = lazy(() => import("./SharedFiles"));

// CUSTOM LOADING
import Loading from "../../components/Loading";

// NOT FOUND
import NotFound from "../NotFound";

const Home = () => {
  return (
    <>
      <Navbar />
      <Routes>
        {/* DASHBOARD */}
        <Route path="/" element={
          <Suspense fallback={<Loading fullScreen />}><Dashboard /></Suspense>
        } />

        {/* ALL FILES */}
        <Route path="/files" element={
          <Suspense fallback={<Loading fullScreen />}><Files /></Suspense>
        } />

        {/* ALL SHARED FILES */}
        <Route path="/history" element={
          <Suspense fallback={<Loading fullScreen />}><SharedFiles /></Suspense>
        } />

        {/* NOT FOUND */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </>
  )
}

export default Home;
