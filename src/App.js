
import { BrowserRouter, Route, Routes } from "react-router-dom";
import "./App.css";
// import 'react-date-range/dist/styles.css'; // main style file
// import 'react-date-range/dist/theme/default.css';
// import 'ag-grid-community/styles/ag-grid.css';
// import 'ag-grid-community/styles/ag-theme-alpine.css';
// import 'react-loading-skeleton/dist/skeleton.css'
// import Dashboard from "./pages/dashboard/Dashboard";
// import AddTask from "./pages/task/AddTask";
// import AllTask from "./pages/task/AllTask";
// import Home from "./pages/home/Home";
// import Signup from "./pages/auth/Signup";
// import UserProfile from "./pages/user/UserProfile";
// import AddProcess from "./pages/process/AddProcess";
// import AllProcess from "./pages/process/AllProcess";
// import AddTicket from "./pages/ticket/AddTicket";
// import AllTicket from "./pages/ticket/AllTicket";
// import Login from "./pages/auth/Login";
// import SuperAdminDashboard from "./pages/dashboard/SuperAdminDashboard";
// import SingleTask from "./pages/task/SingleTask";
// import EditTask from "./pages/task/EditTask";
// import AboutUs from "./pages/about-us/AboutUs";
// import OurServices from "./pages/services/OurServices";
// import AllEmployees from "./pages/employees/AllEmployees";
// import AddDepartment from "./pages/departments/AddDepartment";
// import AllDepartment from "./pages/departments/AllDepartments";
// import AddSheet from "./pages/sheet/AddSheet"
// import AllSheet from "./pages/sheet/AllSheet";
// import SingleEmployee from "./pages/employees/SingleEmployee";
// import EditEmployee from "./pages/employees/EditEmployee";
// import UpdateProcess from "./pages/process/UpdateProcess";
// import UpdateTicket from "./pages/ticket/UpdateTicket";
// import AddEmployee from "./pages/employees/AddEmployee";

import Login from "./pages/auth/Login";
import Signup from "./pages/auth/Signup";
import Dashboard from "./pages/dashboard/Dashboard";
import AllTasks from "./pages/tasks/AllTasks";
import AddTask from "./pages/tasks/AddTask";
import UpdateTask from "./pages/tasks/UpdateTask";
import MyPerformance from "./pages/my-performance/MyPerformance";
import SuperAdminDashboard from "./pages/dashboard/SuperAdminDashboard";



function App() {
  return (
    <BrowserRouter>
      {/* <GetUserLocation /> */}
      <Routes>
        {/* Routes wrapped with SideNavbar */}
        <Route
          path="/*"
          element={
            <Routes>
              <Route path='/' element={<Login />} />
              <Route path='/auth/signup' element={<Signup />} />
              <Route path='/auth/login' element={<Login />} />
              <Route path='/dashboard' element={<Dashboard />} />
              <Route path='/super-admin/dashboard' element={<SuperAdminDashboard />} />
              <Route path='/task/add-task' element={<AddTask />} />
              <Route path='/task/all-tasks' element={<AllTasks />} />
              <Route path='/task/update/:task_id' element={<UpdateTask />} />
              <Route path='/dashboard' element={<Dashboard />} />
              <Route path='/my-performance' element={<MyPerformance />} />
              {/* <Route path='/dashboard' element={<Dashboard />} />
              <Route path='/dashboard/super-admin' element={<SuperAdminDashboard />} />
              <Route path='/task/add-task' element={<AddTask />} />
              <Route path='/task/all-tasks' element={<AllTask />} />
              <Route path='/task/view/:task_id' element={<SingleTask />} />
              <Route path='/task/edit/:task_id' element={<EditTask />} />
              <Route path='/process/add-process' element={<AddProcess />} />
              <Route path='/process/update/:process_id' element={<UpdateProcess />} />
              <Route path='/process/all-process' element={<AllProcess />} />
              <Route path='/ticket/add-ticket' element={<AddTicket />} />
              <Route path='/ticket/all-tickets' element={<AllTicket />} />
              <Route path='/ticket/update/:ticket_id' element={<UpdateTicket />} />
              <Route path='/department/add-department' element={<AddDepartment />} />
              <Route path='/department/all-departments' element={<AllDepartment />} />
              <Route path='/sheet/add-sheet' element={<AddSheet />} />
              <Route path='/sheet/all-sheets' element={<AllSheet />} />
              <Route path='/auth/signup' element={<Signup />} />
              <Route path='/auth/login' element={<Login />} />
              <Route path='/user/profile' element={<UserProfile />} />
              <Route path='/employee/add-employee' element={<AddEmployee />} />
              <Route path='/employee/all-employees' element={<AllEmployees />} />
              <Route path='/employee/view/:id' element={<SingleEmployee />} />
              <Route path='/employee/edit/:id' element={<EditEmployee />} />

              <Route path='/our-services' element={<OurServices />} />
              <Route path='/about-us' element={<AboutUs />} /> */}
            </Routes>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
