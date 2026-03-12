require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");

const app = express();
app.use(express.json());

/* ======================
   MongoDB Connection
====================== */

mongoose.connect(process.env.MONGO_URL)
.then(() => console.log("MongoDB connected"))
.catch(err => console.log("MongoDB connection error:", err));


/* ======================
   Product Schema
====================== */

const productSchema = new mongoose.Schema({

  productName: {
    type: String,
    required: true
  },

  productCode: {
    type: String,
    required: true,
    unique: true
  },

  category: {
    type: String,
    enum: ["Electronics","Clothing","Food","Furniture"],
    required: true
  },

  supplierName: {
    type: String,
    required: true
  },

  quantityInStock: {
    type: Number,
    min: 0,
    required: true
  },

  reorderLevel: {
    type: Number,
    min: 1,
    required: true
  },

  unitPrice: {
    type: Number,
    min: 1,
    required: true
  },

  manufactureDate: {
    type: Date,
    required: true
  },

  productType: {
    type: String,
    enum: ["Perishable","Non-Perishable"],
    required: true
  },

  status: {
    type: String,
    enum: ["Available","Out of Stock"],
    default: "Available"
  }

},{timestamps:true});

const Product = mongoose.model("Product", productSchema);


/* ======================
   API ROUTES
====================== */


/* Add Product */

app.post("/products", async (req,res)=>{
  try{

    const product = new Product(req.body);

    await product.save();

    res.status(201).json(product);

  }
  catch(err){

    res.status(400).json({error:err.message});

  }
});


/* Get All Products */

app.get("/products", async (req,res)=>{

  try{

    const products = await Product.find();

    res.status(200).json(products);

  }
  catch(err){

    res.status(500).json({error:err.message});

  }

});

/* Get Product By ID */

app.get("/products/:id", async (req,res)=>{

  try{

    const product = await Product.findById(req.params.id);

    if(!product){

      return res.status(404).json({message:"Product not found"});

    }

    res.status(200).json(product);

  }
  catch(err){

    res.status(500).json({error:err.message});

  }

});

/* Update Product */

app.put("/products/:id", async (req,res)=>{

  try{

    const product = await Product.findByIdAndUpdate(
      req.params.id,
      req.body,
      {new:true, runValidators:true}
    );

    if(!product){

      return res.status(404).json({message:"Product not found"});

    }

    res.status(200).json(product);

  }
  catch(err){

    res.status(400).json({error:err.message});

  }

});

/* Delete Product */

app.delete("/products/:id", async (req,res)=>{

  try{

    const product = await Product.findByIdAndDelete(req.params.id);

    if(!product){

      return res.status(404).json({message:"Product not found"});

    }

    res.status(200).json({message:"Product deleted successfully"});

  }
  catch(err){

    res.status(500).json({error:err.message});

  }

});

/* Search Product By Name */

app.get("/products/search", async (req,res)=>{

  try{

    const name = req.query.name;

    const products = await Product.find({
      productName: {$regex:name, $options:"i"}
    });

    res.status(200).json(products);

  }
  catch(err){

    res.status(500).json({error:err.message});

  }

});

/* Filter By Category */

app.get("/products/category", async (req,res)=>{

  try{

    const category = req.query.cat;

    const products = await Product.find({category:category});

    res.status(200).json(products);

  }
  catch(err){

    res.status(500).json({error:err.message});

  }

});

/* ======================
   Server Start
====================== */

const PORT = process.env.PORT || 5000;

app.listen(PORT, ()=>{

  console.log(`Server running on port ${PORT}`);

});