import { useRef, useEffect } from "react";
import * as d3 from "d3";

function UserEngagementChart({ users, posts, comments }) {
  const chartRef = useRef(null);

  useEffect(() => {
    if (
      !chartRef.current ||
      users.length === 0 ||
      posts.length === 0 ||
      comments.length === 0
    )
      return;

    // Clear previous chart
    d3.select(chartRef.current).selectAll("*").remove();

    const userData = users.map((user) => {
      const userPosts = posts.filter((post) => post.userId === user.id);
      const postIds = userPosts.map((post) => post.id);
      const userComments = comments.filter((comment) =>
        postIds.includes(comment.postId)
      );

      return {
        id: user.id,
        name: user.name,
        username: user.username,
        posts: userPosts.length,
        comments: userComments.length
      };
    });

    const sortedData = [...userData].sort((a, b) => b.posts - a.posts);

    const margin = { top: 30, right: 70, bottom: 90, left: 60 };
    const width = chartRef.current.clientWidth - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;

    const svg = d3
      .select(chartRef.current)
      .append("svg")
      .attr("width", width + margin.left + margin.right)
      .attr("height", height + margin.top + margin.bottom)
      .append("g")
      .attr("transform", `translate(${margin.left},${margin.top})`);

    const x = d3
      .scaleBand()
      .domain(sortedData.map((d) => d.username))
      .range([0, width])
      .padding(0.3);

    const maxPosts = Math.max(...sortedData.map((d) => d.posts));
    const yPosts = d3
      .scaleLinear()
      .domain([0, maxPosts * 1.2])
      .range([height, 0]);

    const maxComments = Math.max(...sortedData.map((d) => d.comments));
    const yComments = d3
      .scaleLinear()
      .domain([0, maxComments * 1.2])
      .range([height, 0]);

    svg
      .append("g")
      .attr("transform", `translate(0,${height})`)
      .call(d3.axisBottom(x))
      .selectAll("text")
      .attr("transform", "translate(-10,0)rotate(-45)")
      .style("text-anchor", "end")
      .style("font-size", "12px");

    svg
      .append("g")
      .call(d3.axisLeft(yPosts))
      .append("text")
      .attr("fill", "#3e8ed0")
      .attr("transform", "rotate(-90)")
      .attr("y", -margin.left + 15)
      .attr("x", -height / 2)
      .attr("text-anchor", "middle")
      .text("Number of Posts");

    svg
      .append("g")
      .attr("transform", `translate(${width}, 0)`)
      .call(d3.axisRight(yComments))
      .append("text")
      .attr("fill", "#eda338")
      .attr("transform", "rotate(-90)")
      .attr("y", margin.right - 5)
      .attr("x", -height / 2)
      .attr("text-anchor", "middle")
      .text("Number of Comments");

    svg
      .selectAll(".bar-posts")
      .data(sortedData)
      .enter()
      .append("rect")
      .attr("class", "bar-posts")
      .attr("x", (d) => x(d.username))
      .attr("width", x.bandwidth() / 2)
      .attr("y", (d) => yPosts(d.posts))
      .attr("height", (d) => height - yPosts(d.posts))
      .attr("fill", "#3e8ed0")
      .attr("rx", 4)
      .on("mouseover", function (event, d) {
        d3.select(this).attr("opacity", 0.7);

        tooltip.transition().duration(200).style("opacity", 0.9);

        tooltip
          .html(
            `
          <div style="padding: 8px;">
            <div><strong>${d.name}</strong></div>
            <div>Posts: ${d.posts}</div>
          </div>
        `
          )
          .style("left", event.pageX + 10 + "px")
          .style("top", event.pageY - 28 + "px");
      })
      .on("mouseout", function () {
        d3.select(this).attr("opacity", 1);

        tooltip.transition().duration(500).style("opacity", 0);
      });

    svg
      .selectAll(".bar-comments")
      .data(sortedData)
      .enter()
      .append("rect")
      .attr("class", "bar-comments")
      .attr("x", (d) => x(d.username) + x.bandwidth() / 2)
      .attr("width", x.bandwidth() / 2)
      .attr("y", (d) => yComments(d.comments))
      .attr("height", (d) => height - yComments(d.comments))
      .attr("fill", "#eda338")
      .attr("rx", 4)
      .on("mouseover", function (event, d) {
        d3.select(this).attr("opacity", 0.7);

        tooltip.transition().duration(200).style("opacity", 0.9);

        tooltip
          .html(
            `
          <div style="padding: 8px;">
            <div><strong>${d.name}</strong></div>
            <div>Comments Received: ${d.comments}</div>
          </div>
        `
          )
          .style("left", event.pageX + 10 + "px")
          .style("top", event.pageY - 28 + "px");
      })
      .on("mouseout", function () {
        d3.select(this).attr("opacity", 1);

        tooltip.transition().duration(500).style("opacity", 0);
      });

    svg
      .append("text")
      .attr("x", width / 2)
      .attr("y", -margin.top / 2)
      .attr("text-anchor", "middle")
      .style("font-size", "16px")
      .style("font-weight", "bold")
      .style("fill", "#fff")
      .text("User Engagement: Posts vs Comments Received");

    const legend = svg
      .append("g")
      .attr("class", "legend")
      .attr("transform", `translate(${width - 160}, ${margin.top})`);

    legend
      .append("rect")
      .attr("x", 0)
      .attr("y", 0)
      .attr("width", 15)
      .attr("height", 15)
      .attr("fill", "#3e8ed0")
      .attr("rx", 2);

    legend
      .append("text")
      .attr("x", 20)
      .attr("y", 12.5)
      .style("font-size", "12px")
      .text("Posts");

    legend
      .append("rect")
      .attr("x", 0)
      .attr("y", 25)
      .attr("width", 15)
      .attr("height", 15)
      .attr("fill", "#eda338")
      .attr("rx", 2);

    legend
      .append("text")
      .attr("x", 20)
      .attr("y", 37.5)
      .style("font-size", "12px")
      .text("Comments Received");

    const tooltip = d3
      .select("body")
      .append("div")
      .attr("class", "tooltip")
      .style("opacity", 0)
      .style("position", "absolute")
      .style("background", "white")
      .style("border", "1px solid #ddd")
      .style("border-radius", "4px")
      .style("padding", "6px")
      .style("pointer-events", "none")
      .style("z-index", 10);

    return () => {
      d3.select("body").selectAll(".tooltip").remove();
    };
  }, [chartRef, users, posts, comments]);

  return (
    <div
      className="chart-container"
      ref={chartRef}
      style={{ width: "100%", height: "400px" }}
    ></div>
  );
}

export default UserEngagementChart;
