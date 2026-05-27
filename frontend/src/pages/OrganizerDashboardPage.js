import React,{useState , useEffect} from 'react';
import axios from 'axios';
import { Link } from 'react-router-dom';
import SalesChart from '../components/SalesChart';

const OrganizerDashboardPage = () => {
    //set up state to manage the events,loading status and any potential errors
    const [myEvents , setMyEvents] = useState([]);
    const [loading , setLoading] = useState(true);
    const [error , setError] = useState(null);

    //use the useEffect hook to fetch data when the component mounts.
    useEffect(() =>{
        const fetchMyEvents = async () => {
            try{
                const token = localStorage.getItem('token');
                if (!token){
                    throw new Error('Authentication token not found.Please log in again.')
                }

                const config = {
                    headers :{
                        'Content-Type':'application/json',
                        'Authorization':`Bearer ${token}`,
                    },
                };

                //make the authenticated GET request to the endpoint you just created.
                const { data } = await axios.get('/api/events/my-events/all', config);

                setMyEvents(data);

            }catch(err){
                //if an error occurs, capture it in the error state.
                setError(err.response?.data?.message || err.message || 'Failed to fetch events.');
                console.error("Error fetching organizer's events:" , err);
            }finally{
                setLoading(false);
            }
        };

        fetchMyEvents();
    },[]);

    const handleDelete = async (eventId) => {
      try{
        const token = localStorage.getItem('token');
        const config = {headers: {Authorization: `Bearer ${token}`}};

        await axios.delete(`/api/events/${eventId}` , config);

        //frontend state update
        setMyEvents(myEvents.filter(e => e._id !== eventId));
      }catch(err){
        alert(err.response?.data?.message || 'Failed to delete event');
      }
    };

    //Render the UI based on the current state
    if (loading){
        return <div>Loading your events....</div>
    }

    if (error){
        return <div style={{color:'red'}}>Error: {error}</div>
    }

    return (
      <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "20px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
          }}
        >
          <h1>Organizer Dashboard</h1>
          {/* here'll add a link to the create event page here later */}
          <Link
            to="/organizer/event/create"
            style={{
              textDecoration: "none",
              color: "#fff",
              backgroundColor: "#28a745",
              padding: "10px 15px",
              borderRadius: "5px",
            }}
          >
            + Create New Events
          </Link>
        </div>

        {/* Sales Chart section */}

        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "stretch", // chart + list same height
            flexWrap: "wrap", // mobile pe stack ho
            gap: "10px", // reduce space
            width: "100%",
            boxShadow: "2px 2px 20px 2px black",
          }}
        >
          {/* Labels/Legend on the left */}
          <div
            style={{
              flex: "1",
              minWidth: "150px",
              padding: "30px",
              boxSizing: "border-box",
              border:"2px solid gray"
            }}
          >
            <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
              <h1>List Of Tickets Available/Events</h1>
              {myEvents.map((event) => (
                <li
                  key={event._id}
                  style={{
                    marginBottom: "8px",
                    fontWeight: "500",
                    color: "#444",
                  }}
                >
                  {event.title} — Tickets:{" "}
                  {event.ticketTypes
                    ? event.ticketTypes.reduce((sum, t) => sum + t.quantity, 0)
                    : 0}
                </li>
              ))}
            </ul>
          </div>

          {/* Chart on the right */}
          <div
            style={{
              flex: "3",
              minWidth: "150px",
              maxWidth:"600px",
              padding: "10px",
              boxSizing: "border-box",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              border:"2px solid gray"
            }}
          >
            <SalesChart
              chartData={myEvents.map((event) => ({
                label: event.title,
                value: event.ticketTypes
                  ? event.ticketTypes.reduce((sum, t) => sum + t.quantity, 0)
                  : 0,
              }))}
            />
          </div>
        </div>

        <h2>My Events</h2>
        {myEvents.length === 0 ? (
          <p>
            You have not created any events yet.Click the button above to get
            started!
          </p>
        ) : (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "15px" }}
          >
            {/* if events,map over them to create a list. */}
            {myEvents.map((event) => (
              <div
                key={event._id}
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "15px",
                  border: "1px solid #ddd",
                  borderRadius: "8px",
                }}
              >
                <div>
                  <h3 style={{ margin: 0 }}>{event.title}</h3>
                  <p style={{ margin: "5px 0", color: "#666" }}>
                    {new Date(event.date).toLocaleDateString()}
                  </p>
                  <div>
                    <Link
                      to={`/organizer/event/${event._id}/manage`}
                      style={{ marginRight: "10px" }}
                    >
                      Manage Attendee
                    </Link>

                    <Link
                      to={`/event/${event._id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      View Public Page
                    </Link>

                    <Link
                      to={`/organizer/event/${event._id}/edit`}
                      style={{ marginLeft: "10px" }}
                    >
                      Edit
                    </Link>

                    <button
                      onClick={() => handleDelete(event._id)}
                      style={{
                        marginLeft: "10px",
                        backgroundColor: "red",
                        color: "#fff",
                        border: "none",
                        padding: "5px 10px",
                        borderRadius: "4px",
                        cursor: "pointer",
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    );
};

export default OrganizerDashboardPage;