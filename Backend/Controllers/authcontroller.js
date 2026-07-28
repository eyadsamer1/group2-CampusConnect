const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("../db");

const SALT_ROUNDS = 30;

async function regester(req,res)
{
        const {name,Email,password}=req.body;

        if(!name||!Email||!password)
        {return res.status(400).json("error all parameters must be fillied and valid");}
        try
        {
            const password_hash = await bcrypt.hash(password,SALT_ROUNDS);
            const result = await pool.quary
            (
                `INSERT INTO users (name, email, password_hash)
                 VALUES ($1, $2, $3)
                 RETURNING id, name, email, created_at`,
                 [name,Email,password_hash]
            );
        
         res.status(201).json(result.rows[0]);
        }
     catch (err) {
      if (err.code === "23505") {
      return res.status(409).json({ error: "An account with that email already exists" });
    }
    console.error(err);
    res.status(500).json({ error: "Could not create account" });
  }
}

async function login(req,res) 
{
    const {email,password}=req.body;
    if(!email||!password)
        {
            return res.status(400).json({ error: "email and password are required" });
        }

    try
    {
        const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
        const user = result.rows[0];
        
        if(!user)
        {return res.status(401).json({ error: "Invalid email or password" });}
         const passwordMatches = await bcrypt.compare(password, user.password_hash);
        
         if (!passwordMatches) 
      {return res.status(401).json({ error: "Invalid email or password" });}
       
        const token = jwt.sign
       (
      { id: user.id, name: user.name, email: user.email },
      process.env.JWT_SECRET,
      { expiresIn: "2h" }
       );
     
        res.json({ token });
    } 
  
     catch (err) 
     {
      console.error(err);
      res.status(500).json({ error: "Login failed" });
      }


}

async function me(req, res) 
{
    res.json({user:req.user})
}

    module.exports = { register, login, me };