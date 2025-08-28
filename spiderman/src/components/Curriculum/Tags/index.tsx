import { Component, Fragment, h } from "preact";

import "../index.css";

export class Tags extends Component<any, any>
{
    render() {
        return (
            this.props.tags.map( (e) => {
                let className = `tutorial-block-tags ${e.style}`
                return (
                    <div className={className}>
                        {e.icon?
                            <img style="width:13px;" src={"/res/icons/curriculum/" + e.icon}/> : 
                            <div/>}  
                        &nbsp; &nbsp;
                        {e.label}
                    </div>
                )
            })
        )
    }
}
