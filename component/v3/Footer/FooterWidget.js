import Link from "next/link";
import ArrowRight from "@/component/v3/Icons/ArrowRight";
import { trackProductSelected } from "@/utils/analytics/mixpanel";
import style from "./style.module.css";

const FooterWidget = ({ group, URL }) => {
  if (!group) return null;

  return (
    <div className={style.ftrWdgt}>
      <h3 className={`font14-b text-ftrHeading ${style.collapsibleTitle}`}>
        {group.name}
      </h3>
      <ul>
        {group.products.map((item, idx) => (
          <li key={idx}>
            <Link className="font16-m text-ftrLink" href={URL[item.shortName] || "/"}>
              {item.name.replace("Insurance", "").replace("Policy", "")}
              <i><ArrowRight /></i>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default FooterWidget;
