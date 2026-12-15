import { Routes, Route } from "react-router-dom";
import AuthPage from "../pages/auth/page.jsx"
import CartPage from "../pages/cart/page.jsx"
import HomePage from "../pages/home/page.jsx"
import PlatesPage from "../pages/plates/page.jsx"
import ProfilePage from "../pages/profile/page.jsx"
import AdminOrdersPage from "../pages/admin/orders/page.jsx"
import PrivateRoute from "./privateRoute";
import PrivateAdminRoute from "./privateAdminRoute.jsx";
import AdminPlatesPage from "../pages/admin/plates/page.jsx";
import AdminHomePage from "../pages/admin/home/page.jsx";
import AdminUsersPage from "../pages/admin/users/page.jsx";
import UserDetailsPage from "../pages/admin/userDetails/page.jsx";
import RolesAdminPage from "../pages/admin/roles/page.jsx";

const AppRoutes = () => {
    return (
        <Routes>
            <Route path="/auth" element={<AuthPage/>}/>

            <Route path="/" element={<HomePage/>}/>

            <Route element={<PrivateRoute/>}>
                <Route path="/plates" element={<PlatesPage/>}/>
                <Route path="/cart" element={<CartPage/>}/>
                <Route path="/profile" element={<ProfilePage/>}/>
            </Route>

            <Route element={<PrivateAdminRoute/>}>
                <Route path="/admin" element={<AdminHomePage/>}></Route>
                <Route path="/admin/orders" element={<AdminOrdersPage/>}></Route>
                <Route path="/admin/plates" element={<AdminPlatesPage/>}></Route>
                <Route path="/admin/users" element={<AdminUsersPage/>}></Route>
                <Route path="/admin/users/view/:id" element={<UserDetailsPage/>}></Route>
                <Route path="/admin/roles" element={<RolesAdminPage/>}></Route>
            </Route>
        </Routes>
    )
}

export default AppRoutes;