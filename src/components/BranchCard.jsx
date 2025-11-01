const BranchCard = ({ branch }) => (
  <div className="card shadow-sm p-3">
    <h5>{branch.name}</h5>
    <p>Code: {branch.code}</p>
    <p>Printer IP: {branch.printerIP}</p>
  </div>
);

export default BranchCard;
