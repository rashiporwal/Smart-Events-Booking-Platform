

import React , {useState} from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import EventForm from "../components/Eventform";


const CreateEventPage = () => {
    const navigate = useNavigate();
    const [isLoading , setIsLoading] = useState(false);
    const [error , setError] = useState(null);

    const handleCreateEvent = async (formData) => {
        setIsLoading(true);
        setError(null);
        try{
            const {imageFile , ...eventData} = formData;
            let finalEventData = { ...eventData };

            //upload the image if it exists
            if (imageFile){
                //create a new FormData object specifically for file upload
                const uploadFormData = new FormData();
                uploadFormData.append('image' , imageFile);

                const token = localStorage.getItem('token');
                const uploadConfig = {
                    headers : {
                        Authorization :`Bearer ${token}`,
                        'Content-Type' : 'multipart/form-data',
                    },
                };

                //get the url
                
                const {data: uploadData} = await axios.post('/api/upload' ,
                uploadFormData , uploadConfig);

                //add the url to the event data
                finalEventData.image = uploadData.imageUrl;
                console.log("Cloudinary upload result:", uploadData);
                console.log("Final Event Data:", finalEventData);


            }


            const token = localStorage.getItem('token');
            const config = {
                headers : {
                    'Content-type' : 'application/json',
                    Authorization :`Bearer ${token}`,
                },
            };

            await axios.post('/api/events' ,finalEventData , config);  //call the createEvent API endpoint you built in a previous step.

           //on success, navigate the user back to their dashboard
           navigate('/organizer/dashboard');
        }catch(err){
            console.error("Error creating event:", err);
            console.log("Error response data:",err.response?.data);
            
            const errorMsg = err.response?.data?.message || err.message || "Failed to create event.";
            setError(errorMsg);
            alert(errorMsg); //  direct feedback
        }finally{
            setIsLoading(false);
        }

        

    };

    return (
        <div style={{maxWidth : '800px' , margin:'0 auto' ,padding:'20px'}}>
            <h1>Create a New Event</h1>
            {error && <p style={{color:'red'}}>{error}</p>}
            <EventForm 
               onSubmit={handleCreateEvent}
               isLoading={isLoading}
               buttonText="Create Event"
            />
        </div>
    );

};

export default CreateEventPage;