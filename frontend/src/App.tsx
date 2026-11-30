import { Suspense, lazy } from "react"
import { Route, Routes } from "react-router-dom"
import { Toaster } from "react-hot-toast"

// AUTHENTICATION
import Login from "./pages/auth/Login"
import Signup from "./pages/auth/Signup"

// DASHBOARD
const Home = lazy(() => import("./pages/Home"));

// DOWNLOAD SHARED FILE
const DownloadSharedFile = lazy(() => import("./pages/Home/DownloadFile"));

// NOT FOUND
const NotFound = lazy(() => import("./pages/NotFound"));

// CUSTOM LOADING
import Loading from "./components/Loading"
import AuthGuard from "./pages/Guard/Auth"
import PageGuard from "./pages/Guard/Page"

const App = () => {
  return (
    <>
      <Routes>

        {/* AUTHENTICATION */}
        <Route element={<AuthGuard />}>
          <Route path="/" element={<Login />} />
          <Route path="/register" element={<Signup />} />
        </Route>

        {/* DASHBOARD */}
        <Route element={<PageGuard />}>
          <Route path="/home/*" element={
            <Suspense fallback={<Loading fullScreen />}> <Home /> </Suspense>
          } />
        </Route>

        {/* DOWNLOAD FILE */}
          <Route path="/shared/:id" element={
            <Suspense fallback={<Loading fullScreen />}> <DownloadSharedFile /> </Suspense>
          } />

        {/* NOT FOUND */}
        <Route path="*" element={
          <Suspense fallback={<Loading fullScreen />}> <NotFound /> </Suspense>
        } />

      </Routes>
      <Toaster />
    </>
  )
}

export default App
