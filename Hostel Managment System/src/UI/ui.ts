import { hostelService } from "../service/hostelService.js";

export class UI {
  private form: HTMLFormElement;
  private tableBody: HTMLTableSectionElement;
  private statsDiv: HTMLDivElement;
  private roomSelect: HTMLSelectElement;
  private searchInput: HTMLInputElement;
  // private editResidentId: string | null = null;
  constructor(private service: hostelService) {
    this.form = document.getElementById("residentForm") as HTMLFormElement;
    this.tableBody = document.getElementById(
      "residentTableBody",
    ) as HTMLTableSectionElement;
    this.statsDiv = document.getElementById("stats") as HTMLDivElement;
    this.roomSelect = document.getElementById(
      "roomNumber",
    ) as HTMLSelectElement;
    this.searchInput = document.getElementById("searchInput") as HTMLInputElement;

    this.init();
  }

  private init(): void {
    this.populateRoomDropdown();
    this.renderResidents();
    this.renderStats();
    this.handleFormSubmit();
    this.handleDelete();
    this.handleSearch();
    this.handleEdit();
  }

  // Populate only vacant rooms
  private populateRoomDropdown(): void {

  this.roomSelect.innerHTML = "";

  const defaultOption = document.createElement("option");
  defaultOption.value = "";
  defaultOption.textContent = "Select Room";
  defaultOption.disabled = true;
  defaultOption.selected = true;

  this.roomSelect.appendChild(defaultOption);

  const vacantRooms = this.service.getVacantRooms();

  if (!vacantRooms || vacantRooms.length === 0) {
    const option = document.createElement("option");
    option.textContent = "No Vacant Rooms";
    option.disabled = true;
    this.roomSelect.appendChild(option);
    return;
  }

  vacantRooms.forEach((room) => {

    if (!room || room.roomNumber === undefined) return;

    const option = document.createElement("option");

    option.value = String(room.roomNumber);
    option.textContent = `Room ${room.roomNumber}`;

    this.roomSelect.appendChild(option);

  });

}
  private renderResidents(): void {
    this.tableBody.innerHTML = "";
    const residents = this.service.getResidents;
    residents.forEach((resident) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${resident.name}</td>
        <td>${resident.age}</td>
        <td>${resident.phone}</td>
        <td>${resident.roomNumber}</td>
        <td>${resident.checkIndate}</td>
      <td>
  <button data-id="${resident.id}" class="editBtn">Edit</button>
  <button data-id="${resident.id}" class="deleteBtn">Delete</button>
</td>
      `;
      this.tableBody.appendChild(row);
    });
  }

  private renderStats(): void {
    const stats = this.service.getRoomStates();

    this.statsDiv.innerHTML = `
      <p>Total Rooms: ${stats.total}</p>
      <p>Occupied Rooms: ${stats.occupied}</p>
      <p>Vacant Rooms: ${stats.vacant}</p>
    `;
  }

  private handleFormSubmit(): void {
    this.form.addEventListener("submit", (event) => {
      event.preventDefault();

      const name = (document.getElementById("name") as HTMLInputElement).value;
      const age = Number(
        (document.getElementById("age") as HTMLInputElement).value,
      );
      const phone = (document.getElementById("phone") as HTMLInputElement)
        .value;
      const roomNumber = Number(this.roomSelect.value);
      const checkInDate = (
        document.getElementById("checkInDate") as HTMLInputElement
      ).value;

      try {
        this.service.addResident(name, age, phone, roomNumber, checkInDate);

        this.renderResidents();
        this.renderStats();
        this.populateRoomDropdown();

        this.form.reset();
      } catch (error: any) {
        alert(error.message);
      }
    });
  }

  private handleDelete(): void {
    this.tableBody.addEventListener("click", (event) => {
      const target = event.target as HTMLElement;

      if (target.classList.contains("deleteBtn")) {
        const id = target.getAttribute("data-id");

        if (id) {
          this.service.removeResident(id);

          this.renderResidents();
          this.renderStats();
          this.populateRoomDropdown();
        }
      }
    });
  }
  private handleSearch(): void {

this.searchInput.addEventListener("keyup", () => {

const keyword = this.searchInput.value;

const result = this.service.searchResident(keyword);

this.tableBody.innerHTML = "";

result.forEach((resident) => {

const row = document.createElement("tr");

row.innerHTML = `
<td>${resident.name}</td>
<td>${resident.age}</td>
<td>${resident.phone}</td>
<td>${resident.roomNumber}</td>
<td>${resident.checkIndate}</td>

<td>
<button data-id="${resident.id}" class="editBtn">Edit</button>
<button data-id="${resident.id}" class="deleteBtn">Delete</button>
</td>
`;

this.tableBody.appendChild(row);

});

});

}
private handleEdit(): void {

this.tableBody.addEventListener("click",(event)=>{

const target = event.target as HTMLElement;

if(target.classList.contains("editBtn")){

const id = target.getAttribute("data-id");

if(id){

const resident = this.service.getResidentById(id);

const name = prompt("Enter new name",resident?.name);
const phone = prompt("Enter new phone",resident?.phone);

if(name && phone){

this.service.updateResident(id,name,phone);

this.renderResidents();
this.renderStats();

}

}

}

});

}
}
