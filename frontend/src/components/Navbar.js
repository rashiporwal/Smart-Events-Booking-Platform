
import React , { useContext } from 'react';
import { Link , useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import './navbar-footer.css';

const Navbar = () => {
    const { user, logout } = useContext(AuthContext);
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/login'); //redirect to login page after logout
    };


    return (
        <nav style={{display: 'flex' , justifyContent:'space-around',padding:'1rem' }} className='nav-container'>
            <div className='nav-left'>  
            <Link to="/">Home</Link>
            <div className='nav-right'>
                {user ? (
                    <>
                      <span style={{marginRight:'1rem'}}
                      className='user-title'
                      >Welcome, {user.name}! ({user.role})</span>

                      {/* Showing my-ticket only for attendee/owner */}
                      {(user.role === "attendee" || user.role === "organizer") &&(
                        <Link to="/my-tickets" style={{marginRight:'1rem'}}>My Tickets</Link>
                      )} 

                      {/* showing /admin/dashboard to modify event page */}
                      { (user.role === "organizer") && (
                        <Link to="/organizer/dashboard" style={{marginRight:'1rem'}}>Dashboard</Link>
                      )}

                      <button onClick={handleLogout} className='logout-btn'>Logout</button>
                    </>

                
                ):(
                    <>
                       <Link to="/login" style={{marginRight:'1rem'}}>Login</Link>
                       <Link to="/register">Register</Link> 
                    </>
                )}
            </div>
            </div>
        </nav>
    );
};

export default Navbar;