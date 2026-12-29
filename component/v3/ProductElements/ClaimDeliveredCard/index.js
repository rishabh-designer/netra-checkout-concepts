import style from "./style.module.css";

export default function ClaimDeliveredCard(props) {
  const {phase, icon, title, items} = props;
  return (
    <div className={style.claimCol}>
      <span>Phase {phase}</span>
      <div className={style.claimHdng}>
        <i>{icon}</i>
        <h4>{title}</h4>
      </div>
      {items.map((item, index) => (
        <div className={style.claimCntnt} key={index}>
          <h5 className={`${item.variant === "success" ? style.sucsLbl : ''}`}><span></span>{item.title}</h5>
          <p>{item.description}</p>
          {/* <span>ETA: <b>{item.days}</b></span> */}
        </div>
      ))}
    </div>
  );
}