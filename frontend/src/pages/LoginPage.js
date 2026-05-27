
import React , { useState , useContext} from 'react';
import { useNavigate } from 'react-router-dom';
import AuthContext from '../context/AuthContext';
import './form.css';

const LoginPage = () => {
    const [email ,setEmail] = useState('');
    const [password , setPassword] = useState('');
    const [error, setError] = useState(null);

    const { login } = useContext(AuthContext);
    const navigate = useNavigate();

    //create the handler fn for when the form is submitted
    const submitHandler = async (e) => {
        //stop the default browser action of reloading the page on form submitting
        e.preventDefault();

        try{
            await login(email ,password);
            navigate('/');
        }catch(err){
            setError(err.response.data.message || 'Login failed.Please try again.')
        }
    };

    //Render the login form using jsx
    return (
        <div class="login-container">
            <h1 className='login-heading'>
                Login
            </h1>
            {error && <p style={{color:'red'}}>{error}</p>}
            {/* The onSumit handler is attached to the form element itself. */}
            <form onSubmit={submitHandler} className='form-div'>
                <div>
                    <label htmlFor='email'>Email Address</label>
                    <input 
                      type='email'
                      id='email'
                      placeholder='Enter the Email'
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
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

                <button type='submit' className='login-btn'>
                    Login
                </button>
            </form>
        </div>
    );
};

export default LoginPage;