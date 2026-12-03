"use client";
import { useEffect, useState } from "react";
import PeopleTable from "../../(kambaz)/courses/[cid]/people/Table";
import * as client from "../../(kambaz)/account/client";

export default function Users() {
  const [users, setUsers] = useState<any[]>([]);
  const [role, setRole] = useState("");
  const [name, setName] = useState("");

  const fetchUsers = async () => {
    setUsers(await client.findAllUsers());
  };
  const filterByRole = async (r: string) => {
    setRole(r);
    setName("");
    setUsers(r ? await client.findUsersByRole(r) : await client.findAllUsers());
  };
  const filterByName = async (n: string) => {
    setName(n);
    setRole("");
    setUsers(n ? await client.findUsersByPartialName(n) : await client.findAllUsers());
  };
  const createUser = async () => {
    const user = await client.createUser({
      firstName: "New",
      lastName: `User ${users.length + 1}`,
      username: `newuser${Date.now()}`,
      password: "password123",
      email: `email${users.length + 1}@neu.edu`,
      section: "S101",
      role: "STUDENT",
    });
    setUsers([...users, user]);
  };
  useEffect(() => {
    fetchUsers();
  }, []);

  return (
    <div id="wd-lab6-users">
      <button
        onClick={createUser}
        className="wd-add-people float-end rounded bg-red-600 px-3 py-1 text-white"
      >
        + Users
      </button>
      <input
        className="me-2 mb-2 w-1/4 rounded border border-neutral-300 p-1"
        placeholder="Search people"
        value={name}
        onChange={(e) => filterByName(e.target.value)}
      />
      <select
        value={role}
        onChange={(e) => filterByRole(e.target.value)}
        className="mb-2 w-1/4 rounded border border-neutral-300 p-1"
      >
        <option value="">All Roles</option>
        <option value="STUDENT">Students</option>
        <option value="TA">Assistants</option>
        <option value="FACULTY">Faculty</option>
        <option value="ADMIN">Administrators</option>
      </select>
      <PeopleTable users={users} fetchUsers={fetchUsers} />
    </div>
  );
}
