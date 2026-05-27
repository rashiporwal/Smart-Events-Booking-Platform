import React , { useContext, useState } from 'react';
//imported useState hook from react to manage our form's sttate
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';

const RegisterPage = () => {
     //set up state for  each input field.-using useState hook to create a state variable and fn to update prgm
     //here initial value for all fields is an empty string.
    const [name , setName] = useState('');
    const [email , setEmail] = useState('');
    const [password , setPassword] = useState('');
    const [confirmPassword , setConfirmPassword] = useState('');
    const [error,setError] = useState(null);

    const { register } = useContext(AuthContext);
    const navigate = useNavigate();

    //the role defaults to 'attendee',matching our backend userModel default
    const [role , setRole] = useState('attendee');
    const [message , setMessage] = useState(null);


    //create a handle normal fn for form submission
    const submitHandler = async (e) => {
        //e.preventDefault() stops the browser's default behaviour of submitting the form.
        e.preventDefault();
        setError(null); //clear previous errors

        // client-side-validation
        //this checks if the entered password match.If not it browser pop alert
        if (password !== confirmPassword){
            setMessage('passwords do not match');
            return; //here stop the fn execution if password don't match
        }
        if (password.length < 6){
            setMessage('Password must be at least 6 characters long');
            return;
        }
        setMessage(null);
        
        try{
            //call the register fn from the context
            await register(name , email , password, role);
            navigate('/'); // If registration is successful,redirect to the homepage

        }catch(err){
            setError(err.response.data.message || 'Registration failed,Please try again.')
        }
    };

    //render the form using jsx
    return(
        <div className='register-container'>
            <h1 className='register-heading'>Register</h1>
            {message && <div style={{color:'red' , marginBottom:'10px'}}>{message}</div>}

            {error && <p style={{color:'red'}}>{error}</p>}
            {/* the onsubmit prop on the form element is linked to our submit handle */}
            <form onsubmit={submitHandler} className='form-div'>
                <div className='register-form-container'>
                    <label htmlFor='name'>
                        Name
                    </label>
                    <input  
                       type='text'
                       id='name'
                       placeholder='Enter your name'
                       value={name}
                       onChange={(e) => setName(e.target.value)}
                       required
                    />

                    <div>
                        <label htmlFor='email'>Email Address</label>
                        <input 
                           type='email'
                           id='email'
                           placeholder='Enter Email'
                           value={email}
                           onChange={(e) => setEmail(e.target.value)}
                           required
                        />
                    </div>

                    <div>
                        <label htmlFor='password'>Password</label>
                        <input 
                          type='password'
                          id='password'
                          placeholder='Enter the password'
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          required
                        />
                    </div>

                    <div>
                        <label htmlFor='confirmPassword'>
                            Confirm Password
                        </label>
                        <input 
                           type='password'
                           id='confirmPassword'
                           placeholder='Confirm Password'
                           value={confirmPassword}
                           onChange={(e) => setConfirmPassword(e.target.value)}
                           required
                        />
                    </div>

                    <div>
                        <label htmlFor='role'>Register as:</label>
                        {/* creating select dropdown allows user to choose their role */}
                        <select id='role' value={role} onChange={(e) => setRole(e.target.value)}>
                            <option value="attendee">Attendee</option>
                            <option value="organizer">Organizer</option>
                        </select>
                    </div>

                    <button className="register-btn" type='submit'>Register</button>
                </div>
            </form>
        </div>
    );

};

export default RegisterPage;