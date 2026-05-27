import React , { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import AuthContext from "../context/AuthContext";

const OrganizerRoute = () => {
  // get the authenticated user and loading status from your context.
  const { user, loading } = useContext(AuthContext);

  //handle loading state - on refresh page
  if (loading) {
    return <div>Loading....</div>;
  }

  // the authorization check - once loading is complete,we chack if a user exists and if their role is 'organizer'
  if (user && user.role === "organizer") {
    //if they are an authenticated organizer,we render the child component
    return <Outlet />;
  } else {
    //If the user is an not an organizer (or  not logged in)
    return <Navigate to="/login" replace />;
  }
};

export default OrganizerRoute;
