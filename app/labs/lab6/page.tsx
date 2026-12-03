import Connection from "./Connection";
import Todos from "./Todos";
import Users from "./Users";

export default function Lab6() {
  return (
    <div id="wd-lab6">
      <h2>Lab 6: MongoDB</h2>
      <h3>MongoDB Connection</h3>
      <Connection />
      <hr />
      <h3>Todos</h3>
      <Todos />
      <hr />
      <h3>Users</h3>
      <Users />
    </div>
  );
}
