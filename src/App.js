import { useEffect, useState } from "react";
import "/node_modules/bulma/css/bulma.min.css";
import "./stylesheets/App.css";
import DashboardCard from "./components/DashboardCard";
import UserEngagementChart from "./components/UserEngagementChart";

function App() {
  const [posts, setPosts] = useState([]);
  const [users, setUsers] = useState([]);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const [usersRes, postsRes, commentsRes] = await Promise.all([
          fetch("https://jsonplaceholder.typicode.com/users").then((res) =>
            res.json()
          ),
          fetch("https://jsonplaceholder.typicode.com/posts").then((res) =>
            res.json()
          ),
          fetch("https://jsonplaceholder.typicode.com/comments").then((res) =>
            res.json()
          )
        ]);

        setUsers(usersRes);
        setPosts(postsRes);
        setComments(commentsRes);
      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  function getStats() {
    return {
      users: users.length,
      posts: posts.length,
      comments: comments.length,
      postsPerUser: (posts.length / (users.length || 1)).toFixed(1),
      commentsPerPost: (comments.length / (posts.length || 1)).toFixed(1)
    };
  }

  const stats = getStats();

  if (loading) {
    return (
      <div className="section">
        <div className="container has-text-centered">
          <button className="button is-large is-loading">Loading</button>
        </div>
      </div>
    );
  }

  return (
    <div className="section">
      <div className="container">
        <h1 className="title is-2">Blog Analytics: User Engagement</h1>
        <div className="card-container">
          <DashboardCard
            header="Total Users"
            title={stats.users.toLocaleString()}
            subTitle="Content Creators"
          />

          <DashboardCard
            header="Total Posts"
            title={stats.posts.toLocaleString()}
            subTitle={stats.postsPerUser + " posts per user"}
          />

          <DashboardCard
            header="Total Comments"
            title={stats.comments.toLocaleString()}
            subTitle={stats.commentsPerPost + " comments per post"}
          />

          <DashboardCard
            header="Average Engagement"
            title={(stats.comments / stats.posts).toFixed(1)}
            subTitle="Comments per post"
          />
        </div>
      </div>
      <div className="box mt-5">
        <h2 className="title is-4">User Engagement Analysis</h2>
        <p className="subtitle is-6">
          Comparison of post count and received comments by user
        </p>

        <div className="content">
          <UserEngagementChart
            posts={posts}
            users={users}
            comments={comments}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
