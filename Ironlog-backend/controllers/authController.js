const pool = require('../config/db.js');
const bcrypt=require('bcryptjs');
const jwt= require('jsonwebtoken');

const registerUser = async (req, res) => 
    {
    try{
        const {username, email, password} = req.body || {};

        if(!username || !email || !password){
            return res.status(400).json({message: 'Please provide username, email and password'});
        }

        // Keep auth using the same table that other records reference.
        // goals.user_id has a foreign key to users.id, so login/register must use users.
        const [existingUser]= await pool.query('SELECT * FROM users WHERE email = ?', [email]);

        if(existingUser.length > 0){
            return res.status(400).json({message: 'Email already in use'});
        }

        const hashedPassword = await bcrypt.hash (password, 10);

        const[result]= await pool.execute('INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)', [username, email, hashedPassword]);

        res.status(201).json({message: 'User registered successfully', userId: result.insertId});

        }catch(error){
            console.error('Register error:', error);
            res.status(500).json({message: 'Server error during registration', error: error.message});
        }
    };

    const LoginUser = async (req, res) => 
        {
        try{
            const {email, password} = req.body || {};

            if(!email || !password){
                return res.status(400).json({message: 'Please provide email and password'});
            }

            const [users]= await pool.query('SELECT * FROM users WHERE email = ?', [email]);

            if(users.length ===0){
                return res.status(400).json({message: 'Invalid email or password'});
            }

            const user=users[0];

            const isPasswordValid = await bcrypt.compare(password, user.password_hash);

            if(!isPasswordValid){
                return res.status(400).json({message: 'Invalid email or password'});
            }

            const token =jwt.sign({id: user.id, email: user.email}, process.env.JWT_SECRET, {expiresIn: '7d'});

            res.json({message: 'Login Successful', token, user: { id: user.id, username: user.username, email: user.email}});

        } catch(error){
            console.error('Login error:', error);
            res.status(500).json({message:'Server error during login', error: error.message});
        }
    };

module.exports={registerUser, LoginUser};
