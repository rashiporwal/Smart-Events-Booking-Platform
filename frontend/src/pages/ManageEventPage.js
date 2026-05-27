
import React , { useState , useEffect } from 'react';


import { Link, useParams } from 'react-router-dom';
import axios from 'axios';

const ManageEventPage = () => {
    //get eventId from the url using the useParams hook.
    const { eventId } = useParams();

    //set up state for our component:attendee ,loading ,and error
    const [attendees , setAttendees] = useState([]);
    const [eventName , setEventName] = useState('');
    const [loading , setLoading] = useState(true);
    const [error , setError] = useState(null);


    //useEffect to fetch the attendee list when the component mounts.
    useEffect(() => {
        const fetchAttendees = async () => {
            try{
                //we need an authenticated request.
                const token = localStorage.getItem('token');
                if (!token){
                    throw new Error('Not authorized.Please log in.');
                }
                const config = {
                    headers :{
                        Authorization : `Bearer ${token}`,
                    },
                };

                //Make the GET request to the endpoint ou created in the last task.
                const response = await axios.get(`/api/events/${eventId}/attendees` , config);
                setAttendees(response.data);

                //fetch the event's basic detail to display its name
                const eventResponse = await axios.get(`/api/events/${eventId}` , config);
                setEventName(eventResponse.data.title);
            }catch(err){
                setError(err.response?.data?.message || err.message);
            }finally{
                setLoading(false);
            }
        };

        fetchAttendees();
    } , [eventId]);

    //render UI based on the state
    if (loading){
        return <div>Loading attendee list....</div>
    }

    if (error){
        return <div style={{color:'red'}}>Error: {}</div>
    }

    return (
      <div style={{ maxWidth: "1000px", margin: "0 auto", padding: "20px" }}>
        <Link to="/organizer/dashboard">&larr; Back to Dashboard</Link>
        <h1 style={{ marginTop: "20px" }}>Manage Event : {eventName}</h1>
        <Link
          to={`/organizer/event/${eventId}/edit`}
          style={{
            textDecoration: "none",
            color: "#fff",
            backgroundColor: "#28a745",
            padding: "10px 15px",
            borderRadius: "5px",
          }}
        >
          Edit Event Details
        </Link>

        <h2 style={{ borderBottom: "1px solid #ddd", paddingBottom: "10px" }}>
          Attendee List
        </h2>

        {attendees.length === 0 ? (
          <p>No tickets have been sold for this event yet.</p>
        ) : (
          //if we have attendees , render them in a semantic HTML table.
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              marginTop: "20px",
            }}
          >
            <thead>
              <tr style={{ backgroundColor: "#f2f2f2", textAlign: "left" }}>
                <th style={{ padding: "12px" }}>Attendee</th>
                <th style={{ padding: "12px" }}>Email</th>
                <th style={{ padding: "12px" }}>Ticket Type</th>
                <th style={{ padding: "12px" }}>Ticket ID</th>
              </tr>
            </thead>

            <tbody>
              {/* Map over the attendees array to create a row for each one. */}
              {attendees.map((attendee, index) => (
                <tr
                  key={attendee.ticketId || index}
                  style={{ borderBottom: "1px solid #ddd" }}
                >
                  <td style={{ padding: "12px" }}>{attendee.attendeeName}</td>
                  <td style={{ padding: "12px" }}>{attendee.attendeeEmail}</td>
                  <td style={{ padding: "12px" }}>{attendee.ticketType}</td>
                  <td
                    style={{
                      padding: "12px",
                      fontFamily: "monospace",
                      fontSize: "12px",
                    }}
                  >
                    {attendee.ticketId}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    );
};


export default ManageEventPage;