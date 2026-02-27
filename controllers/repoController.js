const mongoose = require("mongoose");
const Repository = require("../models/repoModel");
const User = require("../models/userModel");
const Issue = require("../models/issueModel");

async function createRepository(req, res) {
  const { owner, name, issues, content, description, visibility } = req.body;

  try {
    if (!name) {
      return res.status(400).json({ error: "Repository name is required" });
    }

    if (!mongoose.Types.ObjectId.isValid(owner)) {
      return res.status(400).json({ error: "Invalid owner ID" });
    }

    // if (!mongoose.Types.ObjectId.isValid(issues)) {
    //   return res.status(400).json({ error: "Invalid issue ID" });
    // }

    const newRepository = new Repository({
      name,
      description,
      visibility,
      owner,
      content,
      issues,
    });

    const result = await newRepository.save();
    res.status(201).json({
      message: "repository Created!",
      repositoryID: result._id,
    });
  } catch (error) {
    console.error("Errror during repository creation:", error.message);
    res.status(500).send("Server Error");
  }
}

async function getAllRepositories(req, res) {
  try {
    const repositories = await Repository.find({})
      .populate("owner")
      .populate("issues");

    res.json(repositories);
  } catch (error) {
    console.error("Errror during fetching repository:", error.message);
    res.status(500).send("Server Error");
  }
}

async function fetchRepositorybyId(req, res) {
  const repoID = req.params.id;

  try {
    const repository = await Repository.find({ _id: repoID })
      .populate("owner")
      .populate("issues");

    res.json(repository);
  } catch (error) {
    console.error("Errror during fetching repository:", error.message);
    res.status(500).send("Server Error");
  }
}

async function fetchedRepositoryByName(req, res) {
  const repoName = req.params.name;

  try {
    const repository = await Repository.find({ name: repoName })
      .populate("owner")
      .populate("issues");

    res.json(repository);
  } catch (error) {
    console.error("Errror during fetching repository:", error.message);
    res.status(500).send("Server Error");
  }
}

async function fetchedRepositoriesForCurrentUser(req, res) {
  const { userId } = req.params;

  try {
    const repositories = await Repository.find({ owner: userId });

    if (!repositories || repositories.length == 0) {
      return res.status(404).json({ error: "User Repositories not found" });
    }

    res.json({ message: "Respositories Found: ", repositories });
  } catch (error) {
    console.error("Errror during fetching user repository:", error.message);
    res.status(500).send("Server Error");
  }

  console.log("USER ID FROM PARAMS:", userId);

  const allRepos = await Repository.find({});
  // console.log("ALL REPOS IN DB:", allRepos);
}

async function updateRepositoryById(req, res) {
  const { id } = req.params;
  const { content, description } = req.body;

  try {
    const repository = await Repository.findById(id);
    if (!repository) {
      return res.status(404).json({ error: "Repository not found!" });
    }

    repository.content.push(content);
    repository.description = description;

    const updatedRepository = await repository.save();

    res.json({
      message: "Repository updated successfully!",
      repository: updatedRepository,
    });
  } catch (error) {
    console.error("Errror during updating repository:", error.message);
    res.status(500).send("Server Error");
  }
}

async function toggleVisibilityById(req, res) {
  const { id } = req.params;

  try {
    const repository = await Repository.findById(id);
    if (!repository) {
      return res.status(404).json({ error: "Repository not found!" });
    }

    repository.visibility = !repository.visibility;

    const updatedRepository = await repository.save();

    res.json({
      message: "Repository visibility toggled successfully!",
      repository: updatedRepository,
    });
  } catch (error) {
    console.error("Errror during toggeling visibility:", error.message);
    res.status(500).send("Server Error");
  }
}

async function deleteRepositoryById(req, res) {
  const { id } = req.params;

  try {
    const repository = await Repository.findByIdAndDelete(id);
    if (!repository) {
      return res.status(404).json({ error: "Repository not found!" });
    }

    res.json({ message: "Repository deleted seccessfully!" });
  } catch (error) {
    console.error("Errror during deleting repository:", error.message);
    res.status(500).send("Server Error");
  }
}

module.exports = {
  createRepository,
  getAllRepositories,
  fetchRepositorybyId,
  fetchedRepositoryByName,
  fetchedRepositoriesForCurrentUser,
  updateRepositoryById,
  toggleVisibilityById,
  deleteRepositoryById,
};
