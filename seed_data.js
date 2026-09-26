import mongoose from "mongoose";
import dotenv from "dotenv";
import connectDB from "./config/db.js";
import User from "./models/User.js";
import Post from "./models/Post.js";

dotenv.config();

const sampleAvatars = [
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?auto=format&fit=crop&w=400&q=80",
  "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&w=400&q=80",
];

const realisticComments = [
  "The UI architecture here is clean! Did you face any bottlenecks with WebSockets under load?",
  "Bookmarked! Really love the attention to micro-interactions and dark mode palette.",
  "Great choice of tech stack! How are you handling state persistence across edge nodes?",
  "Starred the repo ⭐! Are you planning to add support for webhooks in the next milestone?",
  "This is super slick. Would love to contribute to the telemetry and logging module!",
  "Impressive benchmark results. What did you use for automated load testing?",
  "The responsive design on mobile looks so smooth. Great job on the glassmorphism!",
  "Inspiring build! How are you managing secret management and rotation for production?",
  "Solid project! The real-time synchronization feels buttery smooth.",
  "Really well documented codebase as well. Dropped a star on GitHub!",
  "Super helpful tool for developer workflows. Loving this project showcase!",
  "Great work! How did you handle schema migrations with MongoDB?",
  "The animations in this interface are top notch. Pure Tailwind or Framer Motion?",
  "Amazing initiative. Look forward to seeing the v2 release with plugin extensions!"
];

const newPostsData = [
  {
    title: "HyperPulse - Real-time Collaborative Code Workspace",
    text: "HyperPulse is a high-concurrency collaborative IDE in the browser featuring real-time operational transformation (CRDTs), syntax highlighting for 40+ languages, and integrated peer-to-peer audio/video streaming via WebRTC. Designed for remote engineering teams conducting live pair-programming and technical interviews.",
    techStack: ["Next.js", "TypeScript", "WebRTC", "Socket.io", "Tailwind CSS", "Redis"],
    githubRepoLink: "https://github.com/developer/hyperpulse-workspace",
    images: [
      "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "AetherDB - Distributed In-Memory Cache with Raft Consensus",
    text: "AetherDB is a lightweight, distributed in-memory key-value store built in Go and Node.js. It implements the Raft consensus algorithm for leader election and log replication, providing sub-millisecond read latencies and automatic failover handling for high-throughput microservices.",
    techStack: ["Go", "Node.js", "Distributed Systems", "Docker", "gRPC"],
    githubRepoLink: "https://github.com/developer/aether-distributed-db",
    images: [
      "https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1618401471353-b98afee0b2eb?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "DevLens - Automated PR Intelligence & AI Code Reviewer",
    text: "DevLens integrates with GitHub Webhooks to inspect incoming pull requests, identify potential anti-patterns, calculate code complexity diffs, and generate contextual suggestions using fine-tuned LLM agents. Features automated AST traversal and test coverage verification.",
    techStack: ["React", "Express", "Python", "LangChain", "PostgreSQL", "Tailwind CSS"],
    githubRepoLink: "https://github.com/developer/devlens-ai-reviewer",
    images: [
      "https://images.unsplash.com/photo-1677442136019-21780efad99a?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "OmniTrace - Microservice Observability & APM Dashboard",
    text: "An end-to-end distributed tracing suite built on OpenTelemetry standards. Visualizes transaction waterfalls, service dependency topologies, and error budgets in real time with interactive timeline heatmaps and alerting webhooks.",
    techStack: ["React", "TypeScript", "OpenTelemetry", "ClickHouse", "Express", "Chart.js"],
    githubRepoLink: "https://github.com/developer/omnitrace-observability",
    images: [
      "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1504868584819-f8e8b4b6d7e3?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "CyberVault - Zero-Knowledge End-to-End Encrypted Secrets Manager",
    text: "CyberVault allows development teams to store, share, and inject environment variables securely. Client-side encryption with Argon2id and AES-256-GCM ensures that servers never have access to plaintext credentials or master recovery keys.",
    techStack: ["React", "Node.js", "WebCrypto API", "MongoDB", "Tailwind CSS"],
    githubRepoLink: "https://github.com/developer/cybervault-crypto-keys",
    images: [
      "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "FlowState - Kanban Task Engine with Offline Sync",
    text: "A keyboard-first project management system engineered for high-performance product teams. Features optimistic UI updates, IndexedDB local synchronization, drag-and-drop workflow columns, and bi-directional GitHub Issue synchronization.",
    techStack: ["React", "Redux Toolkit", "Tailwind CSS", "Express", "MongoDB"],
    githubRepoLink: "https://github.com/developer/flowstate-kanban-engine",
    images: [
      "https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "PixelCraft - Web-based Vector & SVG Motion Studio",
    text: "A web-native vector illustration and animation tool running entirely in the browser canvas. Generates production-ready CSS keyframe animations, React SVG components, and Lottie-compatible motion graphics without third-party plugins.",
    techStack: ["Canvas API", "React", "TypeScript", "WebAssembly", "Tailwind CSS"],
    githubRepoLink: "https://github.com/developer/pixelcraft-svg-studio",
    images: [
      "https://images.unsplash.com/photo-1581291518857-4e27b48ff24e?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "AlgoArena - Realtime Code Battleground & Sandbox",
    text: "An interactive competitive coding platform where programmers solve algorithmic challenges head-to-head. Features isolated Docker sandboxes for sandboxed code execution in C++, Rust, Python, and JavaScript with millisecond judge latency.",
    techStack: ["Next.js", "Node.js", "Docker", "Redis Queue", "Socket.io"],
    githubRepoLink: "https://github.com/developer/algoarena-sandbox",
    images: [
      "https://images.unsplash.com/photo-1587620962725-abab7fe55159?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1515879218367-8466d910aaa4?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "StreamForge - Ultra Low Latency Video Streaming Server",
    text: "A media streaming engine leveraging WebRTC WHIP/WHEP and HLS packaging. Designed to broadcast game feeds and technical keynotes with sub-500ms glass-to-glass latency and adaptive bitrate ladder transcoding on GPU instances.",
    techStack: ["Node.js", "FFmpeg", "WebRTC", "React", "Tailwind CSS", "Express"],
    githubRepoLink: "https://github.com/developer/streamforge-media-engine",
    images: [
      "https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "Zenith UI - Accessible Glassmorphism Component Library",
    text: "A modular, accessible React UI kit tailored for sleek modern web applications. Comes with 50+ pre-built compound components, zero layout shifts, strict ARIA compliance, and full Tailwind CSS customizability.",
    techStack: ["React", "Tailwind CSS", "Radix UI", "TypeScript", "Storybook"],
    githubRepoLink: "https://github.com/developer/zenith-ui-components",
    images: [
      "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1542744094-3a31f272c490?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "NeuroDraft - Graph-Powered Markdown Knowledge Studio",
    text: "A personal wiki and knowledge management app that links markdown notes into a dynamic force-directed 3D knowledge graph. Supports bidirectional backlinks, KaTeX math blocks, and local Git synchronization.",
    techStack: ["React", "Three.js", "Electron", "Node.js", "Tailwind CSS"],
    githubRepoLink: "https://github.com/developer/neurodraft-knowledge-graph",
    images: [
      "https://images.unsplash.com/photo-1642543492481-44e81e3914a7?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1451187580459-43490279c0fa?auto=format&fit=crop&w=1200&q=80"
    ]
  },
  {
    title: "CloudShift - Serverless Deployment & Edge Routing Gateway",
    text: "A lightweight cloud control plane that deploys containerized apps to edge nodes with automated SSL provisioning, DNS routing, and health checks. Built as an open-source self-hostable alternative to traditional PaaS platforms.",
    techStack: ["Go", "Node.js", "Docker", "Express", "React", "Tailwind CSS"],
    githubRepoLink: "https://github.com/developer/cloudshift-edge-platform",
    images: [
      "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=1200&q=80",
      "https://images.unsplash.com/photo-1504384308090-c894fdcc538d?auto=format&fit=crop&w=1200&q=80"
    ]
  }
];

function getRandomElements(arr, count) {
  const shuffled = [...arr].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, Math.min(count, arr.length));
}

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const seed = async () => {
  try {
    await connectDB();
    console.log("Connected to MongoDB for seeding...");

    // 1. Fetch all users
    let users = await User.find();
    console.log(`Current users count: ${users.length}`);

    // Update missing user names/profile pics if any
    let avatarIndex = 0;
    for (const u of users) {
      let needsSave = false;
      if (!u.name || u.name === "undefined") {
        u.name = u.email.includes("devuser") ? "Dev Lead" : "Abubakar S.";
        needsSave = true;
      }
      if (!u.profilePic) {
        u.profilePic = sampleAvatars[avatarIndex % sampleAvatars.length];
        avatarIndex++;
        needsSave = true;
      }
      if (!u.bio) {
        u.bio = "Full-stack software engineer passionate about open source and modern web apps.";
        needsSave = true;
      }
      if (!u.techStack || u.techStack.length === 0) {
        u.techStack = ["React", "Node.js", "TypeScript", "Tailwind CSS"];
        needsSave = true;
      }
      if (needsSave) {
        await u.save();
      }
    }

    // Refresh users
    users = await User.find();
    const userIds = users.map((u) => u._id);

    // 2. Create the 12 new posts with random likes and comments
    console.log("Creating 12 new rich developer posts...");
    const createdPosts = [];

    const now = Date.now();
    for (let i = 0; i < newPostsData.length; i++) {
      const data = newPostsData[i];
      // Pick author in round-robin / distributed fashion
      const author = users[i % users.length];

      // Stagger dates across past 14 days
      const daysAgo = (newPostsData.length - i) * 1.1 + Math.random() * 0.5;
      const postDate = new Date(now - daysAgo * 24 * 60 * 60 * 1000);

      // Random likes (between 3 and 8 users)
      const likeCount = getRandomInt(3, Math.min(9, users.length));
      const likes = getRandomElements(userIds, likeCount);

      // Random comments (between 2 and 5 comments)
      const commentCount = getRandomInt(2, 5);
      const commentTexts = getRandomElements(realisticComments, commentCount);
      const comments = [];

      for (let j = 0; j < commentTexts.length; j++) {
        // Comment user should ideally not be the same each time
        const commentAuthor = users[(i + j + 1) % users.length]._id;
        const commentOffsetHours = getRandomInt(1, 24);
        const commentDate = new Date(postDate.getTime() + commentOffsetHours * 3600 * 1000);

        comments.push({
          user: commentAuthor,
          text: commentTexts[j],
          createdAt: commentDate > new Date() ? new Date() : commentDate,
        });
      }

      const post = new Post({
        user: author._id,
        title: data.title,
        text: data.text,
        techStack: data.techStack,
        githubRepoLink: data.githubRepoLink,
        images: data.images,
        likes: likes,
        comments: comments,
        createdAt: postDate,
        updatedAt: postDate,
      });

      await post.save();
      createdPosts.push(post);
      console.log(`- Created: "${post.title}" by ${author.name} (${likes.length} likes, ${comments.length} comments)`);
    }

    // 3. Update existing posts with random likes and comments as well!
    console.log("Adding likes and comments to existing posts...");
    const existingPosts = await Post.find({ _id: { $nin: createdPosts.map((p) => p._id) } });

    for (const post of existingPosts) {
      // Add more likes if few
      const targetLikes = getRandomInt(4, Math.min(8, users.length));
      const newLikesSet = new Set(post.likes.map((id) => id.toString()));
      const candidates = getRandomElements(userIds, targetLikes);
      for (const c of candidates) {
        newLikesSet.add(c.toString());
      }
      post.likes = Array.from(newLikesSet).map((id) => new mongoose.Types.ObjectId(id));

      // Add 2-3 comments if none exist
      if (post.comments.length < 2) {
        const commentCount = getRandomInt(2, 4);
        const commentTexts = getRandomElements(realisticComments, commentCount);
        for (let j = 0; j < commentTexts.length; j++) {
          const commentAuthor = users[j % users.length]._id;
          post.comments.push({
            user: commentAuthor,
            text: commentTexts[j],
            createdAt: new Date(Date.now() - getRandomInt(2, 48) * 3600 * 1000),
          });
        }
      }

      await post.save();
      console.log(`- Updated existing post: "${post.title}" (${post.likes.length} likes, ${post.comments.length} comments)`);
    }

    const totalPosts = await Post.countDocuments();
    console.log(`\n🎉 SEEDING COMPLETE! Total posts in database now: ${totalPosts}`);
    await mongoose.connection.close();
  } catch (error) {
    console.error("Seeding error:", error);
  }
  process.exit(0);
};

seed();
