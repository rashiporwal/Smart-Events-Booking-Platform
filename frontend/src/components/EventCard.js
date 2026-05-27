

import React from 'react';

//import the link component from react-route-dom
import { Link } from 'react-router-dom';

//defining the component
const EventCard = ({ event }) => {
    // a helper fn to format the date for better readability
    const formattedDate = new Date(event.date).toLocaleDateString('en-US',{
        weekday: 'long',
        year : 'numeric',
        month: 'long',
        day: 'numeric',
    });

    // a basic style object for our card.
    const cardStyle = {
        border : '1px solid #ddd',
        borderRadius: '8px',
        padding: '16px',
        margin: '16px',
        maxWidth : '300px',
        boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
        textDecoration: 'none',
        color: 'inherit',
        display: 'block',
    };

    const imageStyles = {
        width:'100%',
        height: '150px',
        objectFit : 'cover',
        borderRadius : '4px',
    };
    
    // render the card
    return (
        //wraping the entire card content in the link component
        <Link to={`/event/${event._id}`} style={cardStyle}>
            <img src={event.image} alt={event.title} style={imageStyles} />
            <h3>{event.title}</h3>
            <p>{formattedDate}</p>
            {/* we can also show a snippet of the description */}
            <p>{event.description.substring(0,100)}...</p>
        </Link>
    );
};

export default EventCard;