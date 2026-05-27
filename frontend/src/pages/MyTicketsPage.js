import React , {useState , useEffect} from 'react';
import { Link } from 'react-router-dom';
import './MyTicketPage.css';

import axios from 'axios';

const MyTicketsPage = () => {
    // Inititalize the component's state using th eloading,/error/db
    const [tickets , setTickets] = useState([]);
    const [loading , setLoading] = useState(true);
    const [error , setError] = useState(null);

    // handle delete ticket
        const handleDelete = async (ticketId) => {
            try{
                const token = localStorage.getItem("token");
                await axios.delete(`/api/orders/my-tickets/${ticketId}`,{
                    headers: {Authorization:`Bearer ${token}`},
                });
                //refresh tickets list
                setTickets(prev => prev.filter(t => t._id !== ticketId));
                
            }catch(error){
                console.error("Failed to delete ticket:",error);
            }
        }
    
    //set up the useEffect hook hook to run once when the component mounts
    useEffect(() => {
        //define an async fn to fetch the user's tickets
        

        const fetchMyTickets = async () => {
            try{
                //setting up the authenicated request--
                const token = localStorage.getItem('token');
                if (!token){
                    throw new Error('No authentication token found.Please log in.');
                }

                const config = {
                    headers : {
                        'Content-Type' : 'application/json',
                        Authorization : `Bearer ${token}`,
                    },
                };

                //Make the API call to our new backend endpoint.
                const { data } = await axios.get('/api/orders/my-tickets',config);

                //update the component's state with the fetched tickets
                setTickets(data);
            }catch(err){
                //handle any error,including auth errors
                setError(err.response?.data?.message || err.message || 'Failed to fetch tickets');
                console.error("Error fetching tickets:" ,err);
            }finally {
                setLoading(false);
            }
        };
        fetchMyTickets();


    },[]); //implement the conditional rendering to handle the component's different
    if (loading) {
        return <div>Loading your tickets...</div>
    }

    if (error){
        return <div>Error: {error}</div>
    }
    return (
        
        <div 
        style={{maxWidth:'900px' , margin:'0 auto ' , padding:'20px'}}>
            <h1>My Tickets</h1>
            <p>Here you can find all the tickets you have purchased.</p>

            {/* This is a crucial UX check.If the user has never bought a ticket */}
            {!loading && !error && ( 
            tickets.length === 0 ? (
                <div style={{ textAlign:'center' , marginTop:'50px',padding:'20px' , backgroundColor:'#f9f9f9',borderRadius:'8px'}}>
                    <h2>You haven't purchased any tickets yet.</h2>
                    <p>Why not find an event to attend?</p>
                    <Link to="/" style={{textDecoration:'none' , color:'#fff' , backgroundColor:'#007bff' , padding:'10px 20px' , borderRadius:'8px'}}>
                    Browse Events
                    </Link>
                </div>
            ):(
               <div style={ {display:'flex' , flexDirection:'column' , gap:'20px'}}>
                {tickets.map((ticket) => (
                    <div key={ticket._id} 
                    style={{display:'flex',
                        flexDirection:'row',
                        flexWrap:'wrap',
                        border : '1px solid #ccc',
                        borderRadius:'8px',
                        overflow :'hidden',
                        boxShadow:'0  4px 8px rgba(0,0,0,0.1',

                    }}>
                        {/* Event details section */}
                        <div style={{padding:'20px' , flex:1}}>
                            {/* from populate(),we can access event details directly  */}
                            <h2>{ticket.event.title}</h2>
                            <p><strong>Date:</strong> {new Date(ticket.event.date).toLocaleString()}</p>
                            <p><strong>Location:</strong> {ticket.event.location}</p>
                            <p><strong>Ticket type:</strong> {ticket.ticketType || 'N/A'}</p>
                            <p><strong>Ticket ID:</strong> {ticket.uniqueCode}</p>

                            <button onClick={() => handleDelete(ticket._id)}>Delete</button>
                        </div>

                        {/* QR code section  */}
                        <div style={{padding:'20px' ,backgroundColor:'#f7f7f7',
                        borderLeft:'1px dashed #ccc', display:'flex' , flexDirection:'column',
                        alignItems:'center',
                        justifyContent:'center'
                        }}>
                            {/* Rendering the QR code using the data url frm our db */}
                            <img src={ticket.qrCode} alt='Ticket QR code ' style={{ width:'150px' , height:'150px'}}/>
                            <p style={{marginTop :'10px' , fontSize:'12px' , color:'#555'}}>Scan at event entry</p>
                        </div>

                    </div>
                ))}
               </div>
            )
            )}
        </div>
    );
};


export default MyTicketsPage;