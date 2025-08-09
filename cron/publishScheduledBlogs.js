const cron = require("node-cron");
const Blog = require("../model/blogModel");

const publishScheduledBlogs = () => {
  // ⏱ Runs every minute
  cron.schedule("* * * * *", async () => {
    try {
      const now = new Date();

      const blogsToPublish = await Blog.find({
        status: "scheduled",
        scheduledDate: { $lte: now },
      });

      for (const blog of blogsToPublish) {
        blog.status = "published";
        blog.publishedDate = new Date();
        blog.scheduledDate = null;
        await blog.save();
      }

      if (blogsToPublish.length > 0) {
        console.log(`✅ Published ${blogsToPublish.length} scheduled blog(s) at ${now.toISOString()}`);
      }
    } catch (err) {
      console.error("❌ Cron job failed:", err.message);
    }
  });
};

module.exports = publishScheduledBlogs;
