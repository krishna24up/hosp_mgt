require("dotenv").config()
const express = require("express")
const mongoose = require("mongoose")

const app = express()

app.use(express.json())

// MongoDB connection
mongoose.connect(process.env.MONGO_URI)
.then(()=>{
    console.log("MongoDB Connected")
})
.catch((err)=>{
    console.log(err)
})

// Patient Schema
const patientSchema = new mongoose.Schema({

    fullName:{
        type:String,
        required:true
    },

    email:{
        type:String,
        required:true,
        unique:true
    },

    phone:{
        type:String,
        required:true
    },

    age:{
        type:Number,
        min:1
    },

    gender:String,

    disease:{
        type:String,
        required:true
    },

    doctorAssigned:{
        type:String,
        required:true
    },

    admissionDate:{
        type:Date,
        default:Date.now
    },

    roomNumber:String,

    patientType:String,

    status:{
        type:String,
        default:"Admitted"
    }

})

const Patient = mongoose.model("Patient",patientSchema)


// POST - Add patient
app.post("/patients",async(req,res)=>{
    try{
        const patient = new Patient(req.body)
        const data = await patient.save()

        res.status(201).json(data)

    }catch(err){
        res.status(400).json({error:err.message})
    }
})


// GET all patients
app.get("/patients",async(req,res)=>{
    try{
        const data = await Patient.find()

        res.status(200).json(data)

    }catch(err){
        res.status(500).json({error:err.message})
    }
})


// GET patient by ID
app.get("/patients/:id",async(req,res)=>{
    try{

        const data = await Patient.findById(req.params.id)

        if(!data){
            return res.status(404).json({message:"Patient not found"})
        }

        res.status(200).json(data)

    }catch(err){
        res.status(500).json({error:err.message})
    }
})


// UPDATE patient
app.put("/patients/:id",async(req,res)=>{
    try{

        const data = await Patient.findByIdAndUpdate(
            req.params.id,
            req.body,
            {new:true}
        )

        if(!data){
            return res.status(404).json({message:"Patient not found"})
        }

        res.status(200).json(data)

    }catch(err){
        res.status(400).json({error:err.message})
    }
})


// DELETE patient
app.delete("/patients/:id",async(req,res)=>{
    try{

        const data = await Patient.findByIdAndDelete(req.params.id)

        if(!data){
            return res.status(404).json({message:"Patient not found"})
        }

        res.status(200).json({message:"Patient deleted"})

    }catch(err){
        res.status(500).json({error:err.message})
    }
})


// SEARCH patient by name
app.get("/patients/search",async(req,res)=>{
    try{

        const name = req.query.name

        const data = await Patient.find({
            fullName:{$regex:name,$options:"i"}
        })

        res.status(200).json(data)

    }catch(err){
        res.status(500).json({error:err.message})
    }
})


// server start
app.listen(process.env.PORT,()=>{
    console.log("Server running on port "+process.env.PORT)
})