const express = require("express");
const cors = require("cors");
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
// const { messaging } = require("firebase-admin");
require("dotenv").config();
const jwt = require("jsonwebtoken");
const app = express();
const port = process.env.PORT || 3000;

// const uri = "mongodb+srv://simpleDBUSER:YU41VZjWxZcDTXR1@cluster0.gs1mqwb.mongodb.net/?appName=Cluster0";

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.gs1mqwb.mongodb.net/?appName=Cluster0`;

// var admin = require("firebase-admin");

// var serviceAccount = require("./smart-deals-59eaf-firebase-admin.json");
// const { UserInfo } = require("firebase-admin/auth");

// admin.initializeApp({
//   credential: admin.credential.cert(serviceAccount),
// });

// middleWare

app.use(cors());
app.use(express.json());

const verifyJWTToken = async (req, res, next) => {
  const authorize = req.headers.authorize;
  if (!authorize) {
    return res.status(401).send({ message: "Unauthorize access" });
  }

  const token = authorize.split(" ")[1];
  if (!token) {
    return res.status(401).send({ message: "Unauthorize access" });
  }

  // token verifyJWT
  jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(401).send({ message: "Unauthorize access" });
    }
    console.log(decoded);
    req.token_email = decoded.email;
    next();
  });
};

// const verifyFirebaseToken = async (req, res, next) => {

//   console.log(req.headers.authorization);
//   const authorization = req.headers.authorization;
//   if (!authorization) {
//     return res.status(401).send({ message: "Unauthorize Access" });
//   }

//   const token = authorization.split(" ")[1];
//   if (!token) {
//     return res.status(401).send({ message: "Unauthorize access" });
//   }

//   //   token theke data ber korar decode poddhoti

//   try {
//     const inforrmation = await admin.auth().verifyIdToken(token);
//     req.token_email = inforrmation.email;
//   } catch {
//     return res.status(401).send({ message: "Unauthorize access" });
//   }

//   next();
// };

// JWT token genarating
app.post("/getToken", async (req, res) => {
  const loggedUser = req.body;
  const token = jwt.sign(loggedUser, process.env.JWT_SECRET, {
    expiresIn: "1h",
  });
  res.send({ token: token });
});

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    await client.connect();

    const db = client.db("smart_db");
    const productsCollection = db.collection("products");
    const bidsCollections = db.collection("bids");
    const usersCollection = db.collection("users");

    //  Users start here

    app.post("/users", async (req, res) => {
      const newUser = req.body;

      const email = req.body.email;
      const query = { email: email };
      const exitingUser = await usersCollection.findOne(query);
      if (exitingUser) {
        res.send("User already have an account");
      } else {
        const result = await usersCollection.insertOne(newUser);
        res.send(result);
      }
    });

    app.get("/users", async (req, res) => {
      const cursor = usersCollection.find();
      const result = await cursor.toArray();
      res.send(result);
    });

    // Products start hare

    app.get("/products", async (req, res) => {
      // const projectUser = {title : 1, price_min: 1, price_max: 1}
      // const cursor = productsCollection.find().sort({price_min : -1}).limit(3).project(projectUser);
      console.log(req.query);
      const email = req.query.email;
      const query = {};
      if (email) {
        query.email = email;
      }
      const cursor = productsCollection.find(query);
      const result = await cursor.toArray();
      res.send(result);
    });

    app.get("/latest-products", async (req, res) => {
      const cursor = productsCollection
        .find()
        .sort({ created_at: -1 })
        .limit(6);
      const result = await cursor.toArray();
      res.send(result);
    });

    app.get("/products/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await productsCollection.findOne(query);
      res.send(result);
    });

    app.post("/products", async (req, res) => {
      const newProduct = req.body;
      const result = await productsCollection.insertOne(newProduct);
      res.send(result);
    });

    app.delete("/products/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await productsCollection.deleteOne(query);
      res.send(result);
    });

    app.patch("/products/:id", async (req, res) => {
      const id = req.params.id;
      const updatedUser = req.body;
      const query = { _id: new ObjectId(id) };
      const update = {
        $set: {
          name: updatedUser.name,
          price: updatedUser.price,
        },
      };
      const result = await productsCollection.updateOne(query, update);
      res.send(result);
    });

    // Bids related collection
    app.get("/bids", verifyJWTToken, async (req, res) => {
      // specifiq email diye khojar jonno
      const email = req.query.email;
      const query = {};
      if (email) {
        query.buyer_email = email;
        if (email !== req.token_email) {
          return res.status(403).send({ message: "Unauthorize access" });
        }
      }

      const cursor = bidsCollections.find(query);
      const result = await cursor.toArray();
      res.send(result);
    });

    app.get("/bids/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await bidsCollections.findOne(query);
      res.send(result);
    });

    app.get("/products/bids/:productId", async (req, res) => {
      const productId = req.params.productId;
      const query = { product: productId };
      const cursor = bidsCollections.find(query).sort({ bid_price: -1 });
      const result = await cursor.toArray();
      res.send(result);
    });

    app.post("/bids", async (req, res) => {
      const newBid = req.body;
      const result = await bidsCollections.insertOne(newBid);
      res.send(result);
    });

    app.delete("/bids/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await bidsCollections.deleteOne(query);
      res.send(result);
    });

    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
  }
}

run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("smart deals server is running now!");
});

app.listen(port, () => {
  console.log(`This is port ${port}`);
});

// ami caile sohojei evabe mongodb er sathe connect korte pari

// client.connect().then(()=>{
//     app.listen(port, ()=>{
//     console.log(`This is smart server port ${port}`)
// })
// }).catch(console.dir)
